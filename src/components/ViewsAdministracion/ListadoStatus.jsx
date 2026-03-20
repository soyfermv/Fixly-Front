import React, { useState } from "react";
import { STATUS_DATA } from "../../data/mockData";
import { Search, Pencil, Trash2, Plus } from "lucide-react";
import StatusFormModal from "./StatusFormModal";
import ConfirmDeleteModal from "./ConfirmDeleteModal";
import Pagination from "../Paginacion";

const ListadoStatus = () => {
  // Se cambió a [statusList, setStatusList] para permitir actualizaciones
  const [statusList, setStatusList] = useState(STATUS_DATA);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [modalMode, setModalMode] = useState("add");
  const [currentPage, setCurrentPage] = useState(1);
  const [statusPerPage, setStatusPerPage] = useState(() => Number(localStorage.getItem('status_perPage')) || 5);

  const indexOfLast = currentPage * statusPerPage;
  const indexOfFirst = indexOfLast - statusPerPage;
  const currentStatus = statusList.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(statusList.length / statusPerPage);

  const handlePageSizeChange = (newSize) => { setStatusPerPage(newSize); setCurrentPage(1); localStorage.setItem('status_perPage', newSize); };
  
  // Lógica de Guardar y Editar
  const handleSave = (formData) => {
    if (modalMode === 'add') {
      const nuevoId = statusList.length > 0 ? Math.max(...statusList.map(s => s.id)) + 1 : 1;
      setStatusList(prev => [...prev, { id: nuevoId, ...formData }]);
    } else {
      setStatusList(prev => prev.map(s => s.id === selectedStatus.id ? { ...s, ...formData } : s));
    }
    setIsFormOpen(false);
  };

  // Lógica de Eliminar
  const handleConfirmDelete = () => {
    setStatusList(prev => prev.filter(s => s.id !== selectedStatus.id));
    setIsDeleteOpen(false);
  };

  const handleOpenAdd = () => { setModalMode("add"); setSelectedStatus(null); setIsFormOpen(true); };
  const handleOpenEdit = (status) => { setModalMode("edit"); setSelectedStatus(status); setIsFormOpen(true); };
  const handleOpenDelete = (status) => { setSelectedStatus(status); setIsDeleteOpen(true); };

  const getStatusStyles = (estatus) => {
    switch (estatus) {
      case "En proceso": return "bg-orange-100 text-orange-600";
      case "Finalizado": return "bg-green-100 text-green-600";
      case "Pendiente": return "bg-red-100 text-red-600";
      default: return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen">
      <div className="bg-white rounded-[2rem] p-8 md:p-10 shadow-xl border border-gray-100">
        <div className="flex flex-col md:flex-row items-center gap-4 mb-10">
          <select className="bg-gray-100 text-gray-600 py-3 px-6 rounded-2xl outline-none w-full md:w-48 font-medium cursor-pointer"><option>Todos</option></select>
          <div className="relative flex-grow w-full md:w-auto">
            <input type="text" className="w-full bg-gray-100 py-3 pl-12 pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400" placeholder="Buscar status por nombre..." />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          </div>
          <button className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-10 py-3 rounded-full font-semibold transition-colors w-full md:w-auto">Filtrar</button>
          <button onClick={handleOpenAdd} className="flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-8 py-3 rounded-full font-semibold transition-all shadow-lg text-sm md:text-base w-full md:w-auto">
            <Plus className="w-5 h-5" /><span className="whitespace-nowrap">Agregar Status</span>
          </button>
        </div>
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full border-separate border-spacing-y-4 text-center min-w-[650px]">
            <thead>
              <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
                <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Status</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Opciones</th>
              </tr>
            </thead>
            <tbody>
              {currentStatus.map((item) => (
                <tr key={item.id} className="bg-gray-50 group transition-colors">
                  <td className="py-5 px-6 whitespace-nowrap">
                    <span className={`px-6 py-2 rounded-full font-medium text-sm whitespace-nowrap inline-block ${getStatusStyles(item.estatus)}`}>{item.estatus}</span>
                  </td>
                  <td className="py-5 px-6 rounded-r-2xl whitespace-nowrap">
                    <div className="flex justify-center gap-3">
                      <button onClick={() => handleOpenEdit(item)} className="w-12 h-12 flex items-center justify-center rounded-xl bg-emerald-100 hover:bg-emerald-500 hover:text-white text-emerald-600 transition-all shadow-sm"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => handleOpenDelete(item)} className="w-12 h-12 flex items-center justify-center rounded-xl bg-rose-100 hover:bg-rose-500 hover:text-white text-rose-600 transition-all shadow-sm"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination currentPage={currentPage} totalPages={totalPages} totalRecords={statusList.length} pageSize={statusPerPage} onPageChange={setCurrentPage} onPageSizeChange={handlePageSizeChange} />
      </div>
      
      {/* Se actualizaron las funciones onSave y onConfirm */}
      <StatusFormModal 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        mode={modalMode} 
        initialData={selectedStatus} 
        onSave={handleSave} 
      />
      <ConfirmDeleteModal 
        isOpen={isDeleteOpen} 
        onClose={() => setIsDeleteOpen(false)} 
        userName={`el status: ${selectedStatus?.estatus}`} 
        onConfirm={handleConfirmDelete} 
      />
    </div>
  );
};

export default ListadoStatus;