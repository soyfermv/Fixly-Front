import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { REPORTES_DATA } from "../../data/mockData";
import { FilePlus } from "lucide-react";
import ReporteFormModal from "./ReporteFormModal";
import ConfirmDeleteModal from "../ViewsAdministracion/ConfirmDeleteModal";

const Reportes = () => {
  const [reportes] = useState(REPORTES_DATA);
  const navigate = useNavigate();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedReporte, setSelectedReporte] = useState(null);
  const [modalMode, setModalMode] = useState("add");

  const handleOpenAdd = () => {
    setModalMode("add");
    setSelectedReporte(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (reporte) => {
    setModalMode("edit");
    setSelectedReporte(reporte);
    setIsFormOpen(true);
  };

  const handleOpenDelete = (reporte) => {
    setSelectedReporte(reporte);
    setIsDeleteOpen(true);
  };

  const getStatusStyles = (estatus) => {
    switch (estatus) {
      case "En proceso":
        return "bg-orange-100 text-orange-600";
      case "Realizado":
        return "bg-green-100 text-green-600";
      case "Pendiente":
        return "bg-red-100 text-red-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-gray-800 tracking-tight uppercase">
          Reportes
        </h2>

        <button 
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-8 py-3 rounded-full font-semibold transition-all shadow-lg w-full md:w-auto"
        >
          <span className="whitespace-nowrap">Agregar reporte</span> <FilePlus size={18} />
        </button>
      </div>

      {/* Card */}
      <div className="bg-white rounded-[2rem] p-8 md:p-10 shadow-xl border border-gray-100">
        <div className="overflow-x-auto scrollbar-hide">
          {/* Añadimos min-w-[950px] para que los 3 botones de opciones y el concepto tengan aire suficiente */}
          <table className="w-full border-separate border-spacing-y-4 text-center min-w-[950px]">
            <thead>
              <tr className="text-gray-500 text-sm">
                {/* Espaciado px-6 y whitespace-nowrap para mantener simetría */}
                <th className="py-3 px-6 bg-gray-50 rounded-l-xl font-semibold text-left pl-6 whitespace-nowrap">
                  Concepto
                </th>
                <th className="py-3 px-6 bg-gray-50 font-semibold whitespace-nowrap">
                  Fraccionamiento
                </th>
                <th className="py-3 px-6 bg-gray-50 font-semibold whitespace-nowrap">
                  Estatus
                </th>
                <th className="py-3 px-6 bg-gray-50 rounded-r-xl font-semibold whitespace-nowrap">
                  Opciones
                </th>
              </tr>
            </thead>

            <tbody>
              {reportes.map((reporte) => (
                <tr key={reporte.id} className="bg-gray-50 group transition-colors">
                  {/* Aplicamos px-6 para espaciado homogéneo */}
                  <td className="py-5 px-6 font-semibold text-gray-700 text-left pl-6 rounded-l-2xl whitespace-nowrap">
                    {reporte.concepto}
                  </td>

                  <td className="py-5 px-6 font-medium text-gray-600 whitespace-nowrap">
                    {reporte.fraccionamiento}
                  </td>

                  <td className="py-5 px-6 whitespace-nowrap">
                    <span className={`px-6 py-2 rounded-full font-medium whitespace-nowrap inline-block ${getStatusStyles(reporte.estatus)}`}>
                      {reporte.estatus}
                    </span>
                  </td>

                  <td className="py-5 px-6 rounded-r-2xl whitespace-nowrap">
                    <div className="flex justify-center gap-3">
                      <button 
                        onClick={() => handleOpenEdit(reporte)}
                        className="bg-emerald-400 hover:bg-emerald-500 text-white px-5 py-2 rounded-full text-sm font-semibold transition-all"
                      >
                        Editar
                      </button>

                      <button
                        onClick={() => navigate("/reportes/seguimiento")}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2 rounded-full text-sm font-semibold transition-all"
                      >
                        Seguimiento
                      </button>

                      <button 
                        onClick={() => handleOpenDelete(reporte)}
                        className="bg-rose-400 hover:bg-rose-500 text-white px-5 py-2 rounded-full text-sm font-semibold transition-all"
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Paginación */}
        <div className="flex flex-wrap justify-center items-center mt-10 gap-3 font-semibold text-gray-500">
          <button className="w-10 h-10 flex items-center justify-center bg-green-500 text-white rounded-xl shadow-md">1</button>
          <button className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors">2</button>
          <button className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors">3</button>
          <span className="px-2">...</span>
          <button className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors">68</button>
        </div>
      </div>

      <ReporteFormModal 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        mode={modalMode}
        initialData={selectedReporte}
        onSave={() => setIsFormOpen(false)}
      />

      <ConfirmDeleteModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        userName={selectedReporte?.concepto}
        onConfirm={() => setIsDeleteOpen(false)}
      />
    </div>
  );
};

export default Reportes;