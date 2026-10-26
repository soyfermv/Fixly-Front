import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
// Servicios
import {
  getReportes,
  createReporte,
  updateReporte,
  deleteReporte,
  getLotes,
} from "../../services/authServiceTemp";
// Iconos y Componentes
import { FilePlus, Pencil, Trash2, Eye, Search, Loader2, Building2, House, History } from "lucide-react";
import ReporteFormModal from "./ReporteFormModal";
import ConfirmDeleteModal from "../ViewsAdministracion/ConfirmDeleteModal";
import Pagination from "../Paginacion";
import { estadoSolicitud } from "../Residente/View/Reportes/solicitudesUtils";
import "../Residente/View/Reportes/solicitudes.css";

const ReportesContenido = () => {
  const [params, setParams] = useSearchParams();
  const categoria = ['domicilio', 'fraccionamiento', 'anteriores'].includes(params.get('categoria')) ? params.get('categoria') : 'fraccionamiento';
  const reporteSeleccionado = Number(params.get('reporte'));
  const setCategoria = valor => setParams({ categoria: valor });
  const [reportes, setReportes] = useState([]);
  const [lotes, setLotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedReporte, setSelectedReporte] = useState(null);
  const [modalMode, setModalMode] = useState("add");
  const [paginaElegida, setCurrentPage] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [estado, setEstado] = useState("todos");
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [reportesPerPage, setReportesPerPage] = useState(
    () => Number(localStorage.getItem("reportes_perPage")) || 5
  );

  useEffect(() => {
    fetchAll();
  }, []);

  /**
   * Carga inicial: Reportes y Lotes en paralelo
   */
  const fetchAll = async () => {
    try {
      setLoading(true);
      const [resReportes, resLotes] = await Promise.all([
        getReportes(),
        getLotes(),
      ]);
      setReportes(resReportes.data);
      setLotes(resLotes.data);
    } catch (error) {
      console.error("Error al cargar datos del módulo de reportes:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReportes = async () => {
    try {
      const res = await getReportes();
      setReportes(res.data);
    } catch (error) {
      console.error("Error al refrescar reportes:", error);
    }
  };

  const filtrados = reportes.filter(r => (r.categoria || 'anteriores') === categoria)
    .filter(r => estado === 'todos' || r.estatus === estado)
    .filter(r => [r.titulo, r.ubicacion, r.usuario?.nombre, r.usuario?.apellido_paterno, (r.lote || r.lote_reportante)?.numero].some(v => String(v || '').toLowerCase().includes(busqueda.toLowerCase())));
  const categorias = [{ id: 'fraccionamiento', label: 'Mantenimiento del fraccionamiento', icon: Building2 }, { id: 'domicilio', label: 'Ayuda a domicilio', icon: House }, ...(reportes.some(r => !r.categoria) ? [{ id: 'anteriores', label: 'Reportes anteriores', icon: History }] : [])];
  const indiceSeleccionado = filtrados.findIndex(r => r.id === reporteSeleccionado);
  const currentPage = paginaElegida ?? (indiceSeleccionado >= 0 ? Math.floor(indiceSeleccionado / reportesPerPage) + 1 : 1);
  const indexOfLast = currentPage * reportesPerPage;
  const indexOfFirst = indexOfLast - reportesPerPage;
  const currentReportes = filtrados.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filtrados.length / reportesPerPage);

  const handlePageSizeChange = (newSize) => {
    setReportesPerPage(newSize);
    setCurrentPage(1);
    localStorage.setItem("reportes_perPage", newSize);
  };


  const handleSave = async (formData) => {
    if (isSaving) return;
    setIsSaving(true); setFormError("");
    try {
      if (modalMode === "add") {
        await createReporte(formData);
      } else {
        await updateReporte(selectedReporte.id, formData);
      }
      await fetchReportes();
      setIsFormOpen(false);
    } catch (error) {
      setFormError(Object.values(error.response?.data?.errors || {}).flat()[0] || error.response?.data?.message || "No se pudo guardar el reporte.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteReporte(selectedReporte.id);
      await fetchReportes();
      setIsDeleteOpen(false);
    } catch (error) {
      console.error("Error al eliminar reporte:", error);
    }
  };

  const handleOpenAdd = () => { setFormError(""); setModalMode("add"); setSelectedReporte(null); setIsFormOpen(true); };
  const handleOpenEdit = (reporte) => { if (reporte.categoria === "domicilio") { navigate(`/reportes/seguimiento/${reporte.id}`); return; } setFormError(""); setModalMode("edit"); setSelectedReporte(reporte); setIsFormOpen(true); };
  const handleOpenDelete = (reporte) => { setSelectedReporte(reporte); setIsDeleteOpen(true); };

  const getStatusStyles = (estatus) => {
    switch (estatus?.toLowerCase()) {
      case "en_proceso": return "bg-orange-100 text-orange-600";
      case "resuelto": return "bg-green-100 text-green-600";
      case "abierto": return "bg-blue-100 text-blue-600";
      case "cerrado": return "bg-gray-200 text-gray-600";
      case "cancelado": return "bg-red-100 text-red-600";
      default: return "bg-gray-100 text-gray-600";
    }
  };

  if (loading)
    return (
      <div className="w-full p-6 flex justify-center items-center min-h-screen bg-gray-100">
        <p className="text-gray-400 text-lg">Cargando reportes...</p>
      </div>
    );

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen font-sans">
      <div className="relative bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100">
        {loading && (
          <div className="absolute inset-0 bg-white/70 backdrop-blur-sm flex flex-col items-center justify-center z-50 rounded-[2rem]">
            <Loader2 className="animate-spin text-[#1632A6]" size={32} />
            <span className="text-gray-500 font-medium mt-2">Cargando reportes...</span>
          </div>
        )}

        <h2 className="mb-6 text-2xl font-bold text-slate-800">Reportes y solicitudes</h2>
        <nav className="solicitudes-tabs" aria-label="Categoría de solicitudes">{categorias.map(c => { const Icon = c.icon; return <button type="button" key={c.id} aria-pressed={categoria === c.id} onClick={() => { setCategoria(c.id); setCurrentPage(1); }}><Icon size={19} />{c.label}<span className="rounded-md bg-white/70 px-2 py-0.5 text-xs">{reportes.filter(r => (r.categoria || 'anteriores') === c.id).length}</span></button>; })}</nav>
        {/* Toolbar */}
        <div className="flex flex-col md:flex-row items-center gap-4 mb-6 md:mb-10">
          <select aria-label="Estado de la solicitud" value={estado} onChange={e => { setEstado(e.target.value); setCurrentPage(1); }} className="bg-gray-100 text-gray-600 py-2 md:py-3 px-4 md:px-6 rounded-2xl outline-none w-full md:w-40 font-medium cursor-pointer text-sm md:text-base">
            <option value="todos">Todos los estados</option>
            <option>abierto</option>
            <option>en_proceso</option>
            <option>resuelto</option>
            <option>cerrado</option>
            <option>cancelado</option>
          </select>

          <div className="relative flex-grow w-full md:w-auto">
            <input
              type="text"
              className="w-full bg-gray-100 py-2 md:py-3 pl-10 pr-4 md:pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400 text-sm md:text-base"
              aria-label="Buscar solicitud"
              value={busqueda}
              onChange={e => { setBusqueda(e.target.value); setCurrentPage(1); }}
              placeholder="Buscar solicitud..."
            />
            <Search className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          </div>

          <button
            onClick={handleOpenAdd}
            className="cursor-pointer flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-8 py-3 rounded-full font-semibold transition-all shadow-lg text-sm md:text-base w-full md:w-auto"
          >
            <span className="whitespace-nowrap">Reportar falla</span>
            <FilePlus size={18} />
          </button>
        </div>
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full border-separate border-spacing-y-4 text-center min-w-[950px]">
            <thead>
              <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
                <th className="py-3 px-6 bg-gray-50 rounded-l-xl text-center whitespace-nowrap">Título</th>
                <th className="py-3 px-6 bg-gray-50 text-center whitespace-nowrap">Lote</th>
                <th className="py-3 px-6 bg-gray-50 text-center whitespace-nowrap">Reportado por</th>
                <th className="py-3 px-6 bg-gray-50 text-center whitespace-nowrap">Estatus</th>
                <th className="py-3 px-6 bg-gray-50 rounded-r-xl text-center whitespace-nowrap">Opciones</th>
              </tr>
            </thead>
            <tbody>
              {!currentReportes.length && <tr><td colSpan={5} className="py-14 text-sm text-slate-400">No hay solicitudes en esta lista.</td></tr>}
              {currentReportes.map((reporte) => (
                <tr key={reporte.id} aria-current={reporte.id === reporteSeleccionado ? "true" : undefined} className={reporte.id === reporteSeleccionado ? "bg-blue-50 ring-2 ring-blue-300 transition-colors" : "bg-gray-50 transition-colors"}>
                  <td className="py-5 px-6 font-semibold text-gray-700 text-center rounded-l-2xl whitespace-nowrap">
                    {reporte.titulo}
                  </td>
                  <td className="py-5 px-6 font-medium text-gray-600 text-center whitespace-nowrap">
                    {(reporte.lote || reporte.lote_reportante) ? `${(reporte.lote || reporte.lote_reportante).manzana ? 'Mza ' + (reporte.lote || reporte.lote_reportante).manzana + ' — ' : ''}Lote ${(reporte.lote || reporte.lote_reportante).numero}` : "—"}
                  </td>
                  <td className="py-5 px-6 font-medium text-gray-600 text-center whitespace-nowrap">
                    {reporte.usuario ? `${reporte.usuario.nombre} ${reporte.usuario.apellido_paterno}` : "—"}
                  </td>
                  <td className="py-5 px-6 whitespace-nowrap text-center">
                    <span className={`px-6 py-2 rounded-full font-medium text-sm whitespace-nowrap inline-block ${getStatusStyles(reporte.estatus)}`}>
                      {estadoSolicitud(reporte, true)}
                    </span>
                  </td>
                  <td className="py-5 px-6 rounded-r-2xl whitespace-nowrap">
                    <div className="flex justify-center gap-3">
                      <button
                        onClick={() => navigate(`/reportes/seguimiento/${reporte.id}`)}
                        title="Ver seguimiento"
                        className="w-10 h-10 flex items-center justify-center rounded-xl bg-blue-100 hover:bg-blue-500 hover:text-white text-blue-600 transition-all shadow-sm"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => handleOpenEdit(reporte)}
                        title={reporte.categoria === "domicilio" ? "Ver seguimiento del servicio" : "Editar reporte"}
                        className="w-10 h-10 flex items-center justify-center rounded-xl bg-emerald-100 hover:bg-emerald-500 hover:text-white text-emerald-600 transition-all shadow-sm"
                      >
                        <Pencil size={16} />
                      </button>
                      {!(reporte.comision_aceptada_at || reporte.tiene_cargo) && <button
                        onClick={() => handleOpenDelete(reporte)}
                        title="Eliminar reporte"
                        className="w-10 h-10 flex items-center justify-center rounded-xl bg-rose-100 hover:bg-rose-500 hover:text-white text-rose-600 transition-all shadow-sm"
                      >
                        <Trash2 size={16} />
                      </button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalRecords={filtrados.length}
          pageSize={reportesPerPage}
          onPageChange={setCurrentPage}
          onPageSizeChange={handlePageSizeChange}
        />
      </div>

      {/* Modales */}
      <ReporteFormModal
        isOpen={isFormOpen}
        onClose={() => { if (!isSaving) setIsFormOpen(false); }}
        error={formError}
        saving={isSaving}
        mode={modalMode}
        initialData={selectedReporte}
        onSave={handleSave}
        lotes={lotes}
      />

      <ConfirmDeleteModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        userName={selectedReporte?.titulo}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default function Reportes() {
  const [params] = useSearchParams();
  return <ReportesContenido key={params.toString()} />;
}
