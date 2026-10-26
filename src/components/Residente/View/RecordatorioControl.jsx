import { useId, useState } from 'react';
import { Bell, BellRing, CalendarDays, Check, Clock3, Pencil, X } from 'lucide-react';
import ResidentActionButton from './ResidentActionButton';
import ResidentIconButton from './ResidentIconButton';
import ResidentDialog from './ResidentDialog';
import './recordatorio-control.css';

const diaLocal = fecha => `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
const horaLocal = fecha => `${String(fecha.getHours()).padStart(2, '0')}:${String(fecha.getMinutes()).padStart(2, '0')}`;
const mostrarFecha = fecha => fecha.toLocaleString('es-MX', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit',
});

export default function RecordatorioControl({ tipo, id, actividad, compact = false, nombre }) {
  const inputId = useId();
  const [editando, setEditando] = useState(false);
  const [dia, setDia] = useState('');
  const [hora, setHora] = useState('');
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const actual = actividad.get(tipo, id)?.recordar_en;
  const guardarKey = `reminder-save-${tipo}-${id}`;
  const cancelarKey = `reminder-cancel-${tipo}-${id}`;
  const deshabilitado = actividad.busy || !actividad.ready;
  const elegida = dia && hora ? new Date(`${dia}T${hora}`) : null;
  const fechaValida = elegida && Number.isFinite(elegida.getTime());

  const abrir = () => {
    const fecha = actual ? new Date(actual) : new Date();
    if (!actual) fecha.setMinutes(fecha.getMinutes() + 60);
    setDia(diaLocal(fecha));
    setHora(horaLocal(fecha));
    setError('');
    setMensaje('');
    setEditando(true);
  };

  const guardar = e => {
    e.preventDefault();
    if (!fechaValida || elegida <= new Date()) {
      setError('Elige un día y una hora futuros.');
      return;
    }
    // Construct in the device's local timezone, then send the same instant in UTC.
    actividad.run(async () => {
      await actividad.save(tipo, id, { recordar_en: elegida.toISOString(), archivado: false });
      setEditando(false);
      setMensaje('Recordatorio guardado.');
    }, guardarKey);
  };

  const cancelar = async () => {
    setMensaje('');
    const ok = await actividad.run(() => actividad.save(tipo, id, { recordar_en: null }), cancelarKey);
    if (ok) { setMensaje('Recordatorio cancelado.'); setEditando(false); }
  };

  const editor = <form onSubmit={guardar} className="reminder-editor" aria-busy={actividad.busyAction === guardarKey}>
      <div className="reminder-editor__heading"><span className="reminder-editor__icon"><Bell size={19} aria-hidden="true" /></span><div><h5>{actual ? 'Cambiar recordatorio' : '¿Cuándo te lo recordamos?'}</h5><p>Elige el día y la hora. Te avisaremos una sola vez.</p></div></div>
      <div className="reminder-editor__fields">
        <label htmlFor={`${inputId}-dia`}>
          <span><CalendarDays size={16} aria-hidden="true" />Día</span>
          <input id={`${inputId}-dia`} type="date" required min={diaLocal(new Date())} value={dia} disabled={deshabilitado} onChange={e => { setDia(e.target.value); setError(''); }} />
        </label>
        <label htmlFor={`${inputId}-hora`}>
          <span><Clock3 size={16} aria-hidden="true" />Hora</span>
          <input id={`${inputId}-hora`} type="time" required value={hora} disabled={deshabilitado} onChange={e => { setHora(e.target.value); setError(''); }} />
        </label>
      </div>
      {fechaValida && <p aria-live="polite" className="reminder-editor__preview"><Clock3 size={16} aria-hidden="true" /><span>Te avisaremos el <strong>{mostrarFecha(elegida)}</strong>.</span></p>}
      {(error || actividad.error) && <p role="alert" className="reminder-editor__error">{error || actividad.error}</p>}
      <div className="reminder-editor__actions">
        <ResidentActionButton type="submit" icon={Check} tone="primary" disabled={deshabilitado} loading={actividad.busyAction === guardarKey}>{actividad.busyAction === guardarKey ? 'Guardando…' : 'Guardar recordatorio'}</ResidentActionButton>
        <ResidentActionButton icon={X} disabled={actividad.busy} onClick={() => setEditando(false)}>Volver</ResidentActionButton>
      </div>
    </form>;

  if (compact) return <div className="reminder-control reminder-control--compact">
    <ResidentIconButton icon={actual ? BellRing : Bell} label={actual ? `Cambiar recordatorio: ${mostrarFecha(new Date(actual))}` : 'Crear recordatorio'} aria-haspopup="dialog" disabled={deshabilitado} onClick={abrir} className={actual ? 'is-scheduled' : ''} />
    <ResidentDialog open={editando} onClose={() => setEditando(false)} busy={actividad.busy} title={actual ? 'Editar recordatorio' : 'Crear recordatorio'} subtitle={nombre}>
      {editor}
      {actual && <div className="resident-dialog__cancel"><ResidentActionButton tone="danger" icon={X} disabled={deshabilitado} loading={actividad.busyAction === cancelarKey} onClick={cancelar}>{actividad.busyAction === cancelarKey ? 'Cancelando…' : 'Cancelar recordatorio'}</ResidentActionButton></div>}
    </ResidentDialog>
    {mensaje && <span role="status" className="sr-only">{mensaje}</span>}
  </div>;

  return <div className="reminder-control">
    {editando ? editor : actual ? <div className="reminder-scheduled">
      <div className="reminder-scheduled__date"><Bell size={18} aria-hidden="true" /><div><strong>Recordatorio programado</strong><p>{mostrarFecha(new Date(actual))}</p></div></div>
      <div className="reminder-scheduled__actions"><ResidentActionButton icon={Pencil} disabled={deshabilitado} onClick={abrir}>Cambiar</ResidentActionButton><ResidentActionButton icon={X} tone="quiet" disabled={deshabilitado} loading={actividad.busyAction === cancelarKey} onClick={cancelar}>{actividad.busyAction === cancelarKey ? 'Cancelando…' : 'Cancelar recordatorio'}</ResidentActionButton></div>
    </div> : <ResidentActionButton tone="primary" icon={Bell} disabled={deshabilitado} onClick={abrir}>Crear recordatorio</ResidentActionButton>}
    {mensaje && <p role="status" className="reminder-success"><Check size={14} aria-hidden="true" />{mensaje}</p>}
  </div>;
}
