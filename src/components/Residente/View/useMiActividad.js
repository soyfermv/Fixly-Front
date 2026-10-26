import { useEffect, useRef, useState } from 'react';
import api from '../../../services/Api';

export default function useMiActividad() {
  const [states, setStates] = useState([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [busyAction, setBusyAction] = useState(null);
  const running = useRef(false);
  useEffect(() => {
    let active = true;
    api.get('/mi-actividad').then(({ data }) => { if (active) { setStates(data); setReady(true); } })
      .catch(() => { if (active) setLoadError('No pudimos cargar tus recordatorios y avisos archivados.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const reload = async () => {
    setLoading(true); setLoadError('');
    try { const { data } = await api.get('/mi-actividad'); setStates(data); setReady(true); }
    catch { setLoadError('No pudimos cargar tus recordatorios y avisos archivados.'); }
    finally { setLoading(false); }
  };
  const get = (tipo, id) => states.find(s => s.tipo === tipo && Number(s.item_id) === Number(id));
  const save = async (tipo, id, data) => {
    const response = await api.patch(`/mi-actividad/${tipo}/${id}`, data);
    setStates(prev => [...prev.filter(s => !(s.tipo === tipo && Number(s.item_id) === Number(id))), response.data]);
  };
  const run = async (action, key = 'general') => {
    if (running.current) return false;
    running.current = true;
    setBusy(true); setBusyAction(key); setError('');
    try { await action(); return true; }
    catch (e) { setError(e.response?.data?.message || 'No se pudo guardar el cambio. Intenta de nuevo.'); return false; }
    finally { running.current = false; setBusy(false); setBusyAction(null); }
  };
  return { get, save, run, reload, ready, busy, busyAction, loading, loadError, error: error || loadError };
}
