import { useEffect, useId, useState } from 'react';
import { Building2, House, ArrowLeft, ArrowRight, Send, Camera, X, CheckCircle2 } from 'lucide-react';
import api from '../../../../services/Api';
import ResidentDialog from '../ResidentDialog';
import ResidentActionButton from '../ResidentActionButton';
import { playSaveSound } from '../../../../Utils/sounds';
import './solicitudes.css';

function SolicitudForm({ categoria, lote, onBack, onClose, onSubmit, setBusy }) {
  const id = useId();
  const domicilio = categoria === 'domicilio';
  const [form, setForm] = useState({ titulo: '', descripcion: '', ubicacion: '', servicio_solicitado: '', horario_preferido: '', id_tipo_reporte: '', id_lote: String(lote?.id_lote || lote?.id || '') });
  const [tipos, setTipos] = useState([]);
  const [lotes, setLotes] = useState([]);
  const [imagen, setImagen] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [loadingLotes, setLoadingLotes] = useState(true);
  const [loadingTipos, setLoadingTipos] = useState(true);
  const [errorTipos, setErrorTipos] = useState('');
  const [confirmacion, setConfirmacion] = useState(null);
  useEffect(() => {
    let active = true;
    api.get('/tipo-reporte').then(({ data }) => { if (active) setTipos(Array.isArray(data) ? data : []); })
      .catch(() => { if (active) setErrorTipos('No pudimos cargar el catálogo. Cierra y vuelve a intentarlo.'); })
      .finally(() => { if (active) setLoadingTipos(false); });
    return () => { active = false; };
  }, [domicilio]);
  useEffect(() => {
    let active = true;
    api.get('/reportes/mis-domicilios').then(({ data }) => {
      const rows = Array.isArray(data) ? data : data.data || [];
      if (active) {
        setLotes(rows);
        setForm(prev => ({ ...prev, id_lote: rows.some(r => String(r.id) === prev.id_lote) ? prev.id_lote : rows.length === 1 ? String(rows[0].id) : '' }));
      }
    }).catch(() => { if (active) setError('No pudimos consultar tus domicilios. Vuelve a intentarlo.'); })
      .finally(() => { if (active) setLoadingLotes(false); });
    return () => { active = false; };
  }, [domicilio]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  const change = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  const archivo = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      setError('Elige una foto JPG, PNG o WEBP de hasta 2 MB.'); e.target.value = ''; return;
    }
    setError(''); setImagen(file); setPreview(URL.createObjectURL(file));
  };
  const guardar = async (aceptacion = null) => {
    if (saving) return;
    playSaveSound();
    setSaving(true); setBusy(true); setError('');
    try {
      const data = new FormData();
      data.append('categoria', categoria);
      data.append('descripcion', form.descripcion.trim());
      if (domicilio) data.append('titulo', form.titulo.trim());
      data.append('fecha_reporte', new Date().toISOString());
      data.append('id_tipo_reporte', form.id_tipo_reporte);
      if (form.id_lote) data.append('id_lote', form.id_lote);
      if (domicilio) {
        data.append('acepta_comision', '1');
        data.append('comision_confirmada', aceptacion.importe);
      }
      if (imagen) data.append('imagen', imagen);
      const respuesta = await api.post('/reportes', data);
      setEnviado(true);
      Promise.resolve(onSubmit?.(respuesta.data.reporte)).catch(() => {});
     } catch (e) {
      setError(Object.values(e.response?.data?.errors || {}).flat()[0] || e.response?.data?.message || 'No se pudo enviar. Tus datos siguen aquí para que lo intentes de nuevo.');
      if (e.response?.status === 409) {
        setConfirmacion(null);
        try { const { data } = await api.get('/tipo-reporte'); setTipos(Array.isArray(data) ? data : []); } catch { setErrorTipos('No se pudo actualizar el catálogo. Vuelve a intentarlo.'); }
      }
    }
    finally { setSaving(false); setBusy(false); }
  };
  const enviar = e => {
    e.preventDefault();
    if (saving) return;
    if (!domicilio) { guardar(); return; }
    const tipo = tipos.find(t => String(t.id) === form.id_tipo_reporte);
    if (!tipo) { setError('Selecciona el tipo de servicio.'); return; }
    setError('');
    setConfirmacion({ nombre: tipo.nombre, importe: Number(tipo.comision || 0).toFixed(2) });
  };
  if (enviado) return <div className="solicitud-success" role="status"><CheckCircle2 size={48} /><h4>{domicilio ? 'Recibimos tu solicitud de ayuda' : 'Recibimos tu reporte'}</h4><p>{domicilio ? 'La administración revisará tu solicitud. La comisión aceptada es adicional al costo del servicio.' : 'Podrás consultar las novedades en la pestaña Fraccionamiento.'}</p><ResidentActionButton tone="primary" onClick={onClose}>Entendido</ResidentActionButton></div>;
  return <form onSubmit={enviar} className="solicitud-form">
    <button type="button" onClick={onBack} disabled={saving} className="solicitud-back"><ArrowLeft size={16} />Cambiar tipo de solicitud</button>
    <div className="solicitud-photo">
      <label htmlFor={id + '-foto'} className="solicitud-photo__label">
        <span className="solicitud-photo__circle">{preview ? <img src={preview} alt="Foto del problema" /> : <Camera size={28} />}</span>
        <span className="solicitud-photo__caption">{preview ? 'Cambiar foto' : 'Foto del problema (opcional)'}</span>
        <input id={id + '-foto'} className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={archivo} disabled={saving} />
      </label>
      {preview && <button type="button" className="solicitud-photo__remove" disabled={saving} onClick={() => { setImagen(null); setPreview(''); }}><X size={14} />Quitar foto</button>}
      <small>JPG, PNG o WEBP · Máximo 2 MB</small>
    </div>
    <>
      {lotes.length > 1 && <label htmlFor={id + '-lote'}>{domicilio ? 'Domicilio' : 'Lote desde el que reportas'}<select id={id + '-lote'} name="id_lote" value={form.id_lote} required disabled={saving || loadingLotes} onChange={change}><option value="">Selecciona tu lote</option>{lotes.map(r => <option key={r.id} value={r.id}>Lote {r.numero}{r.manzana ? ' · Manzana ' + r.manzana : ''}</option>)}</select></label>}
      {loadingLotes && <p role="status" className="text-sm text-slate-500">Consultando tu domicilio…</p>}
      {domicilio && !loadingLotes && !lotes.length && <p role="alert" className="solicitud-error">Necesitas un lote asignado para solicitar ayuda a domicilio. Contacta a la administración.</p>}
      {domicilio && <label htmlFor={id + '-titulo'}>Título del reporte<input id={id + '-titulo'} name="titulo" required maxLength={255} value={form.titulo} disabled={saving} onChange={change} placeholder="Ej. Fuga de agua en el lavabo" /></label>}
    </>
    <label htmlFor={id + '-tipo'}>{domicilio ? 'Tipo de servicio / comisión' : 'Tipo de reporte'}<select id={id + '-tipo'} name="id_tipo_reporte" required value={form.id_tipo_reporte} disabled={saving || loadingTipos} onChange={change}><option value="">{loadingTipos ? 'Cargando tipos…' : 'Selecciona un tipo'}</option>{tipos.map(tipo => <option key={tipo.id} value={tipo.id}>{tipo.nombre}{domicilio ? ' — Comisión: ' + new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(tipo.comision || 0)) + ' MXN' : ''}</option>)}</select></label>
    {errorTipos && <p role="alert" className="solicitud-error">{errorTipos}</p>}
    {!loadingTipos && !errorTipos && !tipos.length && <p role="alert" className="solicitud-error">La administración aún no tiene tipos de reporte activos.</p>}
    <label htmlFor={id + '-detalle'}>Descripción<textarea id={id + '-detalle'} name="descripcion" required rows={4} value={form.descripcion} disabled={saving} onChange={change} placeholder={domicilio ? 'Describe el problema de tu domicilio…' : 'Describe la falla y dónde ocurre…'} /></label>
    {domicilio && <div className="solicitud-comision-note"><strong>Esta solicitud de ayuda a domicilio tiene comisión.</strong><p>La comisión es adicional al pago del servicio. Antes de enviar podrás revisar y aceptar el importe.</p></div>}
    {error && <p role="alert" className="solicitud-error">{error}</p>}
    <div className="solicitud-form__actions"><ResidentActionButton type="submit" tone="primary" icon={Send} loading={saving} disabled={loadingTipos || !tipos.length || loadingLotes || (domicilio && !lotes.length)}>{saving ? 'Enviando…' : domicilio ? 'Enviar solicitud de ayuda' : 'Enviar reporte'}</ResidentActionButton><ResidentActionButton disabled={saving} onClick={onClose}>Cancelar</ResidentActionButton></div>
    <ResidentDialog className="solicitud-dialog solicitud-dialog--confirm" icon={House} open={!!confirmacion} onClose={() => setConfirmacion(null)} busy={saving} title="¿Aceptas la comisión adicional?" subtitle={confirmacion?.nombre}>
      <p className="text-sm text-slate-500">Comisión por la solicitud de ayuda a domicilio</p>
      <p className="my-4 text-3xl font-bold text-slate-800">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(confirmacion?.importe || 0))} <small className="text-sm font-normal text-slate-400">MXN</small></p>
      <p className="text-sm leading-relaxed text-slate-600"><strong>Esta comisión se paga aparte del costo del servicio.</strong> No es el precio de la reparación. Se generará al marcar la solicitud como resuelta.</p>
      {error && <p role="alert" className="solicitud-error mt-4">{error}</p>}
      <div className="solicitud-form__actions mt-5"><ResidentActionButton tone="primary" loading={saving} onClick={() => guardar(confirmacion)}>{saving ? 'Enviando…' : 'Aceptar y enviar solicitud'}</ResidentActionButton><ResidentActionButton disabled={saving} onClick={() => setConfirmacion(null)}>No, volver</ResidentActionButton></div>
    </ResidentDialog>
  </form>;
}

function NuevoReporteContenido({ isOpen, onClose, onSubmit, lote }) {
  const [categoria, setCategoria] = useState(null);
  const [busy, setBusy] = useState(false);
  const cerrar = () => { if (!busy) { setCategoria(null); onClose(); } };
  return <ResidentDialog className="solicitud-dialog" icon={categoria === 'domicilio' ? House : Building2} open={isOpen} onClose={cerrar} busy={busy} title={!categoria ? '¿En qué te podemos ayudar?' : categoria === 'domicilio' ? 'Ayuda para mi domicilio' : 'Falla del fraccionamiento'}>
    {!categoria ? <div className="solicitud-options">
      <button type="button" className="solicitud-option" onClick={() => setCategoria('fraccionamiento')}><span className="solicitud-option__icon"><Building2 size={27} /></span><span><strong>Reportar una falla del fraccionamiento</strong><small>Calles, alumbrado, accesos y áreas comunes.</small></span><ArrowRight size={19} /></button>
      <button type="button" className="solicitud-option is-home" onClick={() => setCategoria('domicilio')}><span className="solicitud-option__icon"><House size={27} /></span><span><strong>Pedir ayuda para mi domicilio</strong><small>Servicios para tu casa. Tiene comisión adicional al costo del servicio.</small></span><ArrowRight size={19} /></button>
    </div> : <SolicitudForm key={categoria} categoria={categoria} lote={lote} onBack={() => setCategoria(null)} onClose={cerrar} onSubmit={onSubmit} setBusy={setBusy} />}
  </ResidentDialog>;
}

export default function NuevoReporteModal(props) { return props.isOpen ? <NuevoReporteContenido {...props} /> : null; }
