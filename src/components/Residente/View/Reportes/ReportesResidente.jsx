import React, { useState, useEffect, useCallback } from "react";
import { useOutletContext, useNavigate, useSearchParams } from "react-router-dom";
import { Plus, Search, ChevronRight, Building2, House, History, Loader2, Trash2 } from "lucide-react";
import { estadoSolicitud } from './solicitudesUtils';
import './solicitudes.css';
import ResidentIconButton from '../ResidentIconButton';
import ResidentActionButton from '../ResidentActionButton';
import ResidentDialog from '../ResidentDialog';
import NuevoReporteModal from "./NuevoReporteModal";
import api from "../../../../services/Api";

const ReportesResidenteContenido = () => {
  const [params, setParams] = useSearchParams();
  const categoria = ['domicilio', 'fraccionamiento', 'anteriores'].includes(params.get('categoria')) ? params.get('categoria') : 'fraccionamiento';
  const reporteSeleccionado = Number(params.get('reporte'));
  const setCategoria = valor => setParams({ categoria: valor });
  const { user, fraccionamiento, lote } = useOutletContext();
  const navigate = useNavigate();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [reportes, setReportes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [reporteABorrar, setReporteABorrar] = useState(null);
  const [borrando, setBorrando] = useState(false);
  const [error, setError] = useState('');
  const [errorBorrado, setErrorBorrado] = useState('');
  const [mensaje, setMensaje] = useState('');

  const fetchReportes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      // Obtenemos todos los reportes y filtramos por el lote del residente
      const response = await api.get(`/reportes`);
      const dataBruta = Array.isArray(response.data) ? response.data : (response.data.data || []);

      const misReportes = dataBruta; // La API limita por cuenta y asignaciones activas, también sin lote.

      // Ordenamos por fecha (más recientes primero)
      setReportes(misReportes.sort((a, b) => b.id - a.id));
    } catch (error) {
      setError('No se pudieron cargar tus reportes. Intenta nuevamente.');
      console.error("Error al obtener reportes:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReportes();
  }, [fetchReportes]);

  const borrarReporte = async () => {
    if (borrando || !reporteABorrar) return;
    setBorrando(true); setErrorBorrado('');
    try {
      await api.delete(`/reportes/${reporteABorrar.id}/mi-lista`);
      setReportes(prev => prev.filter(r => r.id !== reporteABorrar.id));
      setReporteABorrar(null);
      setMensaje('Reporte eliminado de tu lista.');
    } catch (e) {
      setErrorBorrado(e.response?.data?.message || 'No se pudo borrar el reporte. Intenta nuevamente.');
    } finally { setBorrando(false); }
  };

  // Sincronización de colores con el panel administrativo
  const getStatusStyles = (estatus) => {
    const s = estatus?.toLowerCase().replace(/\s+/g, '_');
    switch (s) {
      case "abierto":     return "text-blue-600 border-blue-600 bg-blue-50";
      case "en_proceso":  return "text-orange-500 border-orange-500 bg-orange-50";
      case "resuelto":    return "text-green-600 border-green-600 bg-green-50";
      case "cerrado":     return "text-gray-500 border-gray-500 bg-gray-50";
      case "cancelado":   return "text-red-600 border-red-600 bg-red-50";
      default:            return "text-gray-400 border-gray-400 bg-gray-50";
    }
  };

  const reportesFiltrados = reportes.filter(r => (r.categoria || 'anteriores') === categoria).filter(r =>
    r.titulo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.id?.toString().includes(searchTerm)
  ).sort((a, b) => Number(b.id === reporteSeleccionado) - Number(a.id === reporteSeleccionado));

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-500">
      <div className="bg-white rounded-[2.5rem] p-8 shadow-sm">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">
              {fraccionamiento?.nombre || "Cargando..."}
            </p>
            <h2 className="text-2xl font-bold text-gray-800">Mis reportes y solicitudes</h2>
          </div>

          <ResidentActionButton icon={Plus} tone="primary" onClick={() => setIsModalOpen(true)}>Crear solicitud</ResidentActionButton>
        </div>

        <div className="solicitudes-tabs" aria-label="Tipo de solicitud">
          <button type="button" aria-pressed={categoria === 'fraccionamiento'} onClick={() => setCategoria('fraccionamiento')}><Building2 size={18} />Fraccionamiento</button>
          <button type="button" aria-pressed={categoria === 'domicilio'} onClick={() => setCategoria('domicilio')}><House size={18} />Mi domicilio</button>
          {reportes.some(r => !r.categoria) && <button type="button" aria-pressed={categoria === 'anteriores'} onClick={() => setCategoria('anteriores')}><History size={18} />Anteriores</button>}
        </div>
        {error && <p role="alert" className="mb-4 text-sm text-red-600">{error}</p>}
        {mensaje && <p role="status" className="mb-4 text-sm text-emerald-700">{mensaje}</p>}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-3.5 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Buscar reporte..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 bg-gray-50 rounded-2xl border-none outline-none text-sm"
          />
        </div>

        <div className="space-y-4 min-h-[200px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-10 text-gray-400">
              <Loader2 className="animate-spin mb-2" />
              <p className="text-sm italic">Sincronizando con administración...</p>
            </div>
          ) : reportesFiltrados.length > 0 ? (
            reportesFiltrados.map((reporte) => (
              <div
                key={reporte.id}
                aria-current={reporte.id === reporteSeleccionado ? "true" : undefined}
                className={`flex items-center gap-3 p-5 border rounded-2xl transition-colors group ${reporte.id === reporteSeleccionado ? "border-blue-300 bg-blue-50 ring-2 ring-blue-300" : "border-gray-100 hover:bg-gray-50"}`}
              >
                <button type="button" aria-label={`Ver reporte: ${reporte.titulo}`} onClick={() => navigate(`${reporte.id}`)} className="min-w-0 flex-1 flex flex-wrap items-center justify-between gap-3 text-left cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-blue-600">
                <div className="min-w-0 flex flex-col gap-1">
                  <span className="font-semibold text-gray-700 group-hover:text-[#1e3a6e] transition-colors uppercase text-sm">
                    {reporte.titulo}
                  </span>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">
                    Ticket #{reporte.id.toString().padStart(3, '0')} • {reporte.created_at?.split('T')[0] || 'Reciente'}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`px-4 py-1.5 rounded-full border text-[10px] font-black uppercase tracking-widest ${getStatusStyles(reporte.estatus)}`}>
                    {estadoSolicitud(reporte)}
                  </span>
                  <ChevronRight size={18} className="text-gray-300 group-hover:text-[#1e3a6e] transition-transform group-hover:translate-x-1" />
                </div>
                </button>
                <ResidentIconButton icon={Trash2} label={`Borrar reporte: ${reporte.titulo}`} tone="danger" disabled={borrando} loading={borrando && reporteABorrar?.id === reporte.id} onClick={() => { setErrorBorrado(''); setReporteABorrar(reporte); }} />
              </div>
            ))
          ) : (
            <div className="text-center py-10">
              <p className="text-gray-400 text-sm italic">No se encontraron reportes.</p>
            </div>
          )}
        </div>
      </div>

      <ResidentDialog open={!!reporteABorrar} onClose={() => setReporteABorrar(null)} busy={borrando} title="¿Borrar este reporte?" subtitle={reporteABorrar?.titulo}>
        <p className="text-sm leading-relaxed text-slate-600">Se quitará de tu lista. La administración conservará el seguimiento y los cargos o pagos asociados.</p>
        {errorBorrado && <p role="alert" className="mt-3 text-sm text-red-600">{errorBorrado}</p>}
        <div className="mt-5 flex flex-wrap gap-2"><ResidentActionButton icon={Trash2} tone="danger" loading={borrando} onClick={borrarReporte}>{borrando ? 'Borrando…' : 'Borrar reporte'}</ResidentActionButton><ResidentActionButton disabled={borrando} onClick={() => setReporteABorrar(null)}>Cancelar</ResidentActionButton></div>
      </ResidentDialog>
      <NuevoReporteModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        user={user}
        lote={lote}
        onSubmit={async nuevo => { if (nuevo?.categoria) setCategoria(nuevo.categoria); await fetchReportes(); }}
      />
    </div>
  );
};

export default function ReportesResidente() {
  const [params] = useSearchParams();
  return <ReportesResidenteContenido key={params.toString()} />;
}
