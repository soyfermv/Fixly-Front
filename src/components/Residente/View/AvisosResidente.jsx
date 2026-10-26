import { useEffect, useState } from 'react';
import { Archive, ArchiveRestore, CalendarDays, Check, CircleAlert, Clock3, Inbox, Megaphone, RefreshCw, Trash2 } from 'lucide-react';
import api from '../../../services/Api';
import useMiActividad from './useMiActividad';
import RecordatorioControl from './RecordatorioControl';
import ResidentActionButton from './ResidentActionButton';
import ResidentIconButton from './ResidentIconButton';
import ResidentDialog from './ResidentDialog';
import './avisos-residente.css';

const vigente = aviso => aviso.activo && (!aviso.fecha_expiracion || String(aviso.fecha_expiracion).slice(0, 10) >= new Date().toLocaleDateString('en-CA'));
const fecha = valor => valor ? new Date(`${String(valor).slice(0, 10)}T12:00:00`).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
const secciones = [
  { id: 'vigentes', label: 'Vigentes', icon: Megaphone, descripcion: 'Lo que está pasando en tu comunidad.' },
  { id: 'finalizados', label: 'Finalizados', icon: Clock3, descripcion: 'Avisos que terminaron o dejaron de estar activos.' },
  { id: 'archivados', label: 'Archivados', icon: Archive, descripcion: 'Los avisos que guardaste fuera de tu lista. Puedes restaurarlos cuando quieras.' },
];

export default function AvisosResidente() {
  const [avisos, setAvisos] = useState([]);
  const [tab, setTab] = useState('vigentes');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmarArchivo, setConfirmarArchivo] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [confirmarBorrado, setConfirmarBorrado] = useState(false);
  const actividad = useMiActividad();
  useEffect(() => {
    api.get('/avisos').then(({ data }) => setAvisos(data.sort((a,b) => new Date(b.fecha) - new Date(a.fecha))))
      .catch(() => setError('No pudimos cargar los avisos de tu comunidad.')).finally(() => setLoading(false));
  }, []);
  const grupos = { vigentes: [], finalizados: [], archivados: [] };
  avisos.forEach(a => grupos[actividad.get('aviso', a.id)?.archivado ? 'archivados' : vigente(a) ? 'vigentes' : 'finalizados'].push(a));
  const visibles = grupos[tab];
  const seccion = secciones.find(s => s.id === tab);
  const cargando = loading || actividad.loading;
  const cambiarTab = id => { setTab(id); setConfirmarArchivo(false); setMensaje(''); };
  const archivar = async aviso => {
    const restaurar = tab === 'archivados';
    const ok = await actividad.run(() => actividad.save('aviso', aviso.id, { archivado: !restaurar }), `archive-aviso-${aviso.id}`);
    if (ok) setMensaje(restaurar ? 'Aviso restaurado. Lo encontrarás en Vigentes o Finalizados.' : 'Aviso archivado. Puedes recuperarlo en Archivados.');
  };
  const archivarTodos = async () => {
    const ok = await actividad.run(async () => {
      for (const a of visibles) await actividad.save('aviso', a.id, { archivado: true });
    }, 'archive-all');
    if (ok) { setConfirmarArchivo(false); setMensaje('Avisos archivados. Puedes recuperarlos desde Archivados.'); }
  };
  const borrarTodos = async () => {
    const ok = await actividad.run(async () => {
      const { data } = await api.delete('/mi-actividad/avisos');
      setAvisos(prev => prev.filter(a => Number(a.id) > Number(data.eliminados_hasta)));
    }, 'delete-notices');
    if (ok) { setConfirmarBorrado(false); setConfirmarArchivo(false); setMensaje('Se eliminaron todos los avisos de tu cuenta.'); }
  };
  const reintentarAvisos = async () => {
    setLoading(true); setError('');
    try { const { data } = await api.get('/avisos'); setAvisos(data.sort((a, b) => new Date(b.fecha) - new Date(a.fecha))); }
    catch { setError('No pudimos cargar los avisos de tu comunidad.'); }
    finally { setLoading(false); }
  };
  return <section className="resident-notices" aria-labelledby="mis-avisos-titulo">
    <header className="notices-heading">
      <div className="notices-heading__icon"><Megaphone size={27} aria-hidden="true" /></div>
      <div><h2 id="mis-avisos-titulo">Mis avisos</h2></div>
    </header>

    <div className="notices-workspace">
      <nav className="notices-tabs" aria-label="Filtrar avisos">{secciones.map(seccion => { const { id, label } = seccion; const Icon = seccion.icon; return <button key={id} type="button" aria-pressed={tab === id} onClick={() => cambiarTab(id)} className={`notices-tab ${tab === id ? 'is-active' : ''}`}>
        <Icon size={18} aria-hidden="true" /><span>{label}</span><span className="notices-tab__count">{cargando || !actividad.ready ? '—' : grupos[id].length}</span>
      </button>; })}</nav>
      <div className="notices-toolbar"><div><h3>{seccion.label}</h3></div>
        <div className="notices-toolbar__actions">{tab !== 'archivados' && visibles.length > 0 && actividad.ready && !cargando && <ResidentIconButton icon={Archive} label="Archivar todos los avisos de esta sección" tone="primary" disabled={actividad.busy} onClick={() => setConfirmarArchivo(true)} />}
          {avisos.length > 0 && actividad.ready && !cargando && <ResidentIconButton icon={Trash2} label="Borrar todos mis avisos" tone="danger" disabled={actividad.busy} loading={actividad.busyAction === 'delete-notices'} onClick={() => setConfirmarBorrado(true)} />}
        </div>
      </div>
      {confirmarArchivo && <div className="notices-confirm" role="group" aria-label="Confirmar archivo de avisos">
        <div><strong>¿Archivar {visibles.length === 1 ? 'este aviso' : `estos ${visibles.length} avisos`}?</strong><p>Se cancelarán sus recordatorios. Podrás recuperar los avisos en Archivados.</p></div>
        <div className="notices-confirm__actions"><ResidentActionButton tone="primary" icon={Archive} loading={actividad.busyAction === 'archive-all'} disabled={actividad.busy} onClick={archivarTodos}>{actividad.busyAction === 'archive-all' ? 'Archivando…' : 'Sí, archivar'}</ResidentActionButton><ResidentActionButton disabled={actividad.busy} onClick={() => setConfirmarArchivo(false)}>Volver</ResidentActionButton></div>
      </div>}
      {mensaje && <div className="notices-feedback notices-feedback--success" role="status"><Check size={19} aria-hidden="true" /><span>{mensaje}</span></div>}
      {(error || actividad.error) && <div className="notices-feedback notices-feedback--error" role="alert"><CircleAlert size={21} aria-hidden="true" /><div><strong>{error || actividad.error}</strong>{actividad.loadError && <p>Los avisos siguen disponibles. Reintenta para habilitar el archivo y los recordatorios.</p>}</div>
        {(error || actividad.loadError) && <ResidentActionButton icon={RefreshCw} loading={cargando} onClick={error ? reintentarAvisos : actividad.reload}>Reintentar</ResidentActionButton>}
      </div>}
      <div className="notices-list" aria-busy={cargando}>
        {cargando ? <div className="notices-skeleton" role="status"><span className="sr-only">Cargando tus avisos…</span><div /><div /><div /></div> : !visibles.length ? <div className="notices-empty"><div><Inbox size={30} aria-hidden="true" /></div><h4>{tab === 'vigentes' ? 'Estás al día' : tab === 'archivados' ? 'Todavía no has archivado avisos' : 'No hay avisos finalizados'}</h4><p>{tab === 'vigentes' ? 'Los nuevos avisos de tu comunidad aparecerán aquí.' : tab === 'archivados' ? 'Cuando archives uno, lo encontrarás aquí para consultarlo o restaurarlo.' : 'Aquí podrás consultar los avisos que ya terminaron.'}</p></div> : visibles.map(a => <article key={a.id} className="notice-card">
          <div className="notice-card__body"><div className="notice-card__topline"><span className="notice-card__category"><Megaphone size={15} aria-hidden="true" />AVISO DE LA COMUNIDAD</span><div className="notice-card__controls"><span className={`notice-badge ${vigente(a) ? 'notice-badge--active' : ''}`}><span />{vigente(a) ? 'Vigente' : 'Finalizado'}</span><div className="notice-card__actions">{vigente(a) && tab !== 'archivados' && <RecordatorioControl tipo="aviso" id={a.id} actividad={actividad} compact nombre={a.titulo} />}
            <ResidentIconButton icon={tab === 'archivados' ? ArchiveRestore : Archive} label={tab === 'archivados' ? 'Restaurar aviso' : 'Archivar aviso'} tone="primary" className={tab === 'archivados' ? 'notice-restore-action' : ''} disabled={actividad.busy || !actividad.ready} loading={actividad.busyAction === `archive-aviso-${a.id}`} onClick={() => archivar(a)} /></div></div></div>
            <h4>{a.titulo}</h4><p className="notice-card__description">{a.descripcion}</p>
            <div className="notice-card__dates"><span><CalendarDays size={15} aria-hidden="true" />Publicado el {fecha(a.fecha)}</span><span><Clock3 size={15} aria-hidden="true" />{a.fecha_expiracion ? `${vigente(a) ? 'Vigente hasta el' : 'Finalizó el'} ${fecha(a.fecha_expiracion)}` : 'Sin fecha de finalización'}</span></div>
          </div>

        </article>)}
      </div>
    </div>
    <ResidentDialog open={confirmarBorrado} onClose={() => setConfirmarBorrado(false)} busy={actividad.busy} title="¿Borrar todos tus avisos?">
      <p className="text-sm leading-relaxed text-slate-600">Se quitarán de tu cuenta los avisos vigentes, finalizados y archivados, y se cancelarán sus recordatorios. No podrás restaurarlos desde Archivados. Los avisos de los demás residentes se conservan.</p>
      {actividad.error && <p role="alert" className="mt-3 text-sm text-red-600">{actividad.error}</p>}
      <div className="notices-confirm__actions mt-5"><ResidentActionButton icon={Trash2} tone="danger" loading={actividad.busyAction === 'delete-notices'} disabled={actividad.busy} onClick={borrarTodos}>{actividad.busyAction === 'delete-notices' ? 'Borrando…' : 'Borrar todos'}</ResidentActionButton><ResidentActionButton disabled={actividad.busy} onClick={() => setConfirmarBorrado(false)}>Cancelar</ResidentActionButton></div>
    </ResidentDialog>
  </section>;
}
