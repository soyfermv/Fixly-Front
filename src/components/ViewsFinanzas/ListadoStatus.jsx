import React, { useState } from "react";
import { STATUS_DATA } from "../../data/mockData";
import { Search, Plus, Activity } from "lucide-react";
import StatusFormModal from "./StatusFormModal";
import ConfirmDeleteModal from "../ViewsAdministracion/ConfirmDeleteModal";

const ListadoStatus = () => {
  const [statusList] = useState(STATUS_DATA);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [modalMode, setModalMode] = useState('add');

  const getStatusStyles = (estatus) => {
    switch (estatus) {
      case "En proceso":
        return "bg-orange-100 text-orange-600";
      case "Finalizado":
        return "bg-green-100 text-green-600";
      case "Pendiente":
        return "bg-red-100 text-red-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const handleOpenAdd = () => {
    setModalMode('add');
    setSelectedStatus(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (status) => {
    setModalMode('edit');
    setSelectedStatus(status);
    setIsFormOpen(true);
  };

  const handleOpenDelete = (status) => {
    setSelectedStatus(status);
    setIsDeleteOpen(true);
  };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen font-sans">

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-gray-800 tracking-tight uppercase">
          Status de pagos
        </h2>

        <button
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-8 py-3 rounded-full font-semibold transition-all shadow-lg text-sm md:text-base w-full md:w-auto"
        >
          <span className="whitespace-nowrap">Agregar Status</span> <Plus size={18} />
        </button>
      </div>

      <div className="bg-white rounded-[2rem] p-8 md:p-10 shadow-xl border border-gray-100">

        <div className="flex flex-col md:flex-row items-center gap-4 mb-10">
          <select className="bg-gray-100 text-gray-600 py-3 px-6 rounded-2xl outline-none w-full md:w-48 font-medium cursor-pointer">
            <option>Todos</option>
          </select>

          <div className="relative flex-grow w-full md:w-auto">
            <input
              type="text"
              className="w-full bg-gray-100 py-3 pl-12 pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400"
              placeholder="Buscar por ID o nombre..."
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          </div>

          <button className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-10 py-3 rounded-full font-semibold transition-colors w-full md:w-auto">
            Filtrar
          </button>
        </div>

        <div className="overflow-x-auto scrollbar-hide">
          {/* Ajustamos min-w-[650px] para que las columnas tengan aire suficiente */}
          <table className="w-full border-separate border-spacing-y-4 text-center min-w-[650px]">
            <thead>
              <tr className="text-gray-500 text-sm font-bold uppercase tracking-widest">
                {/* Aplicamos px-6 y whitespace-nowrap para espaciado homogéneo */}
                <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">ID</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Status</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Opciones</th>
              </tr>
            </thead>
            <tbody>
              {statusList.map((item) => (
                <tr key={item.id} className="bg-gray-50 group transition-colors">
                  {/* Celdas con px-6 y prohibición de salto de línea */}
                  <td className="py-5 px-6 font-bold text-gray-700 rounded-l-2xl whitespace-nowrap">
                    #{item.id}
                  </td>
                  <td className="py-5 px-6 whitespace-nowrap">
                    <span className={`px-6 py-2 rounded-full font-bold text-xs uppercase whitespace-nowrap inline-block ${getStatusStyles(item.estatus)}`}>
                      {item.estatus}
                    </span>
                  </td>
                  <td className="py-5 px-6 rounded-r-2xl whitespace-nowrap">
                    <div className="flex justify-center gap-3">
                      <button
                        onClick={() => handleOpenEdit(item)}
                        className="bg-emerald-400 hover:bg-emerald-500 text-white px-6 py-2 rounded-full text-xs font-bold shadow-sm transition-all"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleOpenDelete(item)}
                        className="bg-rose-400 hover:bg-rose-500 text-white px-6 py-2 rounded-full text-xs font-bold shadow-sm transition-all"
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

        <div className="flex justify-center items-center mt-12 gap-3 font-bold text-gray-400">
          <button className="w-10 h-10 flex items-center justify-center bg-green-500 text-white rounded-xl shadow-md">1</button>
          <button className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors border border-gray-100">2</button>
          <span className="px-2">...</span>
          <button className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors border border-gray-100">68</button>
        </div>

      </div>

      <StatusFormModal 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)}
        mode={modalMode}
        initialData={selectedStatus}
        onSave={() => setIsFormOpen(false)}
      />

      <ConfirmDeleteModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        userName={`el status: ${selectedStatus?.estatus}`}
        onConfirm={() => setIsDeleteOpen(false)}
      />
    </div>
  );
};

export default ListadoStatus;