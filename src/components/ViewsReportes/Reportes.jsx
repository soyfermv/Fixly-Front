import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  getReportes,
  createReporte,
  updateReporte,
  deleteReporte,
  getLotes,
} from "../../services/authServiceTemp";
import { FilePlus, Pencil, Trash2, Eye, Search, Loader2 } from "lucide-react";
import ReporteFormModal from "./ReporteFormModal";
import ConfirmDeleteModal from "../ViewsAdministracion/ConfirmDeleteModal";
import Pagination from "../Paginacion";

const Reportes = () => {
  const [reportes, setReportes] = useState([]);
  const [lotes, setLotes] = useState([]);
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

  // Carga reportes Y lotes en paralelo al montar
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
      console.error("Error al cargar datos:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReportes = async () => {
    const res = await getReportes();
    setReportes(res.data);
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
      console.log("ERROR COMPLETO:", error.response);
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
    switch (estatus) {
      case "en_proceso": return "bg-orange-100 text-orange-600";
      case "resuelto": return "bg-green-100 text-green-600";
      case "abierto": return "bg-blue-100 text-blue-600";
      case "cerrado": return "bg-gray-200 text-gray-600";
      case "cancelado": return "bg-red-100 text-red-600";
      default: return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen font-sans">
      <div className="relative bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100">

        {/* 🔥 LOADING OVERLAY */}
        {loading && (
          <div className="absolute inset-0 bg-white/70 backdrop-blur-sm flex flex-col items-center justify-center z-50 rounded-[2rem]">
            <Loader2 className="animate-spin text-[#1632A6]" size={32} />
            <span className="text-gray-500 font-medium">Cargando...</span>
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
            className="flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-8 py-3 rounded-full font-semibold shadow-lg text-sm md:text-base w-full md:w-auto"
          >
            <span className="whitespace-nowrap">Agregar reporte</span>
            <FilePlus size={18} />
          </button>
        </div>

        {/* Tabla */}
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full border-separate border-spacing-y-4 text-center min-w-[950px]">
            <thead>
              <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
                <th className="py-3 px-6 bg-gray-50 rounded-l-xl">Título</th>
                <th className="py-3 px-6 bg-gray-50">Lote</th>
                <th className="py-3 px-6 bg-gray-50">Reportado por</th>
                <th className="py-3 px-6 bg-gray-50">Estatus</th>
                <th className="py-3 px-6 bg-gray-50 rounded-r-xl">Opciones</th>
              </tr>
            </thead>
            <tbody>
              {currentReportes.map((reporte) => (
                <tr key={reporte.id} className="bg-gray-50">
                  <td className="py-5 px-6 font-semibold text-gray-700 rounded-l-2xl">
                    {reporte.titulo}
                  </td>
                  <td className="py-5 px-6 text-gray-600">
                    {reporte.lote ? `Mza ${reporte.lote.manzana} — Lote ${reporte.lote.numero}` : "—"}
                  </td>
                  <td className="py-5 px-6 text-gray-600">
                    {reporte.usuario ? `${reporte.usuario.nombre} ${reporte.usuario.apellido_paterno}` : "—"}
                  </td>
                  <td className="py-5 px-6">
                    <span className={`px-6 py-2 rounded-full text-sm ${getStatusStyles(reporte.estatus)}`}>
                      {reporte.estatus}
                    </span>
                  </td>
                  <td className="py-5 px-6 rounded-r-2xl">
                    <div className="flex justify-center gap-3">
                      <button onClick={() => navigate(`/reportes/seguimiento/${reporte.id}`)} className="w-10 h-10 bg-blue-100 hover:bg-blue-500 hover:text-white text-blue-600 rounded-xl flex items-center justify-center">
                        <Eye size={16} />
                      </button>
                      <button onClick={() => handleOpenEdit(reporte)} className="w-10 h-10 bg-emerald-100 hover:bg-emerald-500 hover:text-white text-emerald-600 rounded-xl flex items-center justify-center">
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => handleOpenDelete(reporte)} className="w-10 h-10 bg-rose-100 hover:bg-rose-500 hover:text-white text-rose-600 rounded-xl flex items-center justify-center">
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

      {/* 👇 lotes={lotes} — esto es lo que faltaba */}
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