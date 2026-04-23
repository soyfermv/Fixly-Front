import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
// Servicios
import {
  getReportes,
  createReporte,
  updateReporte,
  deleteReporte,
  getLotes,
} from "../../services/authServiceTemp";
// Iconos y Componentes
import { FilePlus, Pencil, Trash2, Eye, Search, Loader2 } from "lucide-react";
import ReporteFormModal from "./ReporteFormModal";
import ConfirmDeleteModal from "../ViewsAdministracion/ConfirmDeleteModal";
import Pagination from "../Paginacion";

const Reportes = () => {
  const [reportes, setReportes] = useState([]);
  const [lotes, setLotes] = useState([]); // 👈 NUEVO
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedReporte, setSelectedReporte] = useState(null);
  const [modalMode, setModalMode] = useState("add");
  const [currentPage, setCurrentPage] = useState(1);
  const [reportesPerPage, setReportesPerPage] = useState(
    () => Number(localStorage.getItem("reportes_perPage")) || 5
  );

  useEffect(() => {
    fetchAll();
  }, []);

  /**
   * 🚀 Carga inicial: Reportes y Lotes en paralelo
   */
  const fetchAll = async () => {
    try {
      setLoading(true);
      const [resReportes, resLotes] = await Promise.all([
        getReportes(),
        getLotes(),
      ]);
      setReportes(resReportes.data);
      setLotes(resLotes.data); // 👈 guarda los lotes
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

  const indexOfLast = currentPage * reportesPerPage;
  const indexOfFirst = indexOfLast - reportesPerPage;
  const currentReportes = reportes.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(reportes.length / reportesPerPage);

  const handlePageSizeChange = (newSize) => {
    setReportesPerPage(newSize);
    setCurrentPage(1);
    localStorage.setItem("reportes_perPage", newSize);
  };

  /**
   * 🚀 Guardado: Inyectado con Log detallado de V2 para depuración
   */
  const handleSave = async (formData) => {
    try {
      if (modalMode === "add") {
        await createReporte(formData);
      } else {
        await updateReporte(selectedReporte.id, formData);
      }
      await fetchReportes();
      setIsFormOpen(false);
    } catch (error) {
      // 🚀 Rescatado de V2: Log detallado para ver errores de validación del Back
      console.log("ERROR COMPLETO:", error.response);
      console.log("DETALLES:", error.response?.data?.errors);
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

  const handleOpenAdd = () => { setModalMode("add"); setSelectedReporte(null); setIsFormOpen(true); };
  const handleOpenEdit = (reporte) => { setModalMode("edit"); setSelectedReporte(reporte); setIsFormOpen(true); };
  const handleOpenDelete = (reporte) => { setSelectedReporte(reporte); setIsDeleteOpen(true); };

  const getStatusStyles = (estatus) => {
    switch (estatus?.toLowerCase()) {
      case "en_proceso": return "bg-orange-100 text-orange-600";
      case "resuelto":   return "bg-green-100 text-green-600";
      case "abierto":    return "bg-blue-100 text-blue-600";
      case "cerrado":    return "bg-gray-200 text-gray-600";
      case "cancelado":  return "bg-red-100 text-red-600";
      default:           return "bg-gray-100 text-gray-600";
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

        {/* 🚀 Mantenido de V1: Overlay de carga elegante */}
        {loading && (
          <div className="absolute inset-0 bg-white/70 backdrop-blur-sm flex flex-col items-center justify-center z-50 rounded-[2rem]">
            <Loader2 className="animate-spin text-[#1632A6]" size={32} />
            <span className="text-gray-500 font-medium mt-2">Cargando reportes...</span>
          </div>
        )}

        {/* Toolbar */}
        <div className="flex flex-col md:flex-row items-center gap-4 mb-6 md:mb-10">
          <select className="bg-gray-100 text-gray-600 py-2 md:py-3 px-4 md:px-6 rounded-2xl outline-none w-full md:w-40 font-medium cursor-pointer text-sm md:text-base">
            <option>Todos</option>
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
              placeholder="Buscar reporte..."
            />
            <Search className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          </div>

          <button className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-colors text-sm md:text-base w-full md:w-auto">
            Filtrar
          </button>

          <button
            onClick={handleOpenAdd}
            className="flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-8 py-3 rounded-full font-semibold transition-all shadow-lg text-sm md:text-base w-full md:w-auto"
          >
            <span className="whitespace-nowrap">Agregar reporte</span>
            <FilePlus size={18} />
          </button>
        </div>

        {/* Tabla - 🚀 Estilos de alineación rescatados de V2 */}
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
              {currentReportes.map((reporte) => (
                <tr key={reporte.id} className="bg-gray-50 transition-colors">
                  <td className="py-5 px-6 font-semibold text-gray-700 text-center rounded-l-2xl whitespace-nowrap">
                    {reporte.titulo}
                  </td>
                  <td className="py-5 px-6 font-medium text-gray-600 text-center whitespace-nowrap">
                    {reporte.lote ? `Mza ${reporte.lote.manzana} — Lote ${reporte.lote.numero}` : "—"}
                  </td>
                  <td className="py-5 px-6 font-medium text-gray-600 text-center whitespace-nowrap">
                    {reporte.usuario ? `${reporte.usuario.nombre} ${reporte.usuario.apellido_paterno}` : "—"}
                  </td>
                  <td className="py-5 px-6 whitespace-nowrap text-center">
                    <span className={`px-6 py-2 rounded-full font-medium text-sm whitespace-nowrap inline-block ${getStatusStyles(reporte.estatus)}`}>
                      {reporte.estatus}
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
                        title="Editar reporte"
                        className="w-10 h-10 flex items-center justify-center rounded-xl bg-emerald-100 hover:bg-emerald-500 hover:text-white text-emerald-600 transition-all shadow-sm"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => handleOpenDelete(reporte)}
                        title="Eliminar reporte"
                        className="w-10 h-10 flex items-center justify-center rounded-xl bg-rose-100 hover:bg-rose-500 hover:text-white text-rose-600 transition-all shadow-sm"
                      >
                        <Trash2 size={16} />
                      </button>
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
          totalRecords={reportes.length}
          pageSize={reportesPerPage}
          onPageChange={setCurrentPage}
          onPageSizeChange={handlePageSizeChange}
        />
      </div>

      {/* Modales */}
      <ReporteFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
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

export default Reportes;