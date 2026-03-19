import React, { useState } from 'react';
import { ACCIONES_PAGOS_DATA } from '../../data/mockData';
import { X, Plus, Pencil, Trash2, Search } from 'lucide-react';
import PagoFormulario from '../ViewsFinanzas/Pago_Descargaticket';
import AccionFormModal from './AccionFormModal';
import ConfirmDeleteModal from './ConfirmDeleteModal';
import Pagination from '../Paginacion';

const AccionesPago = () => {
  // Se habilitó setAcciones para permitir la actualización del estado
  const [acciones, setAcciones] = useState(ACCIONES_PAGOS_DATA);
  const [showModal, setShowModal] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [accionSeleccionada, setAccionSeleccionada] = useState(null);
  const [modalMode, setModalMode] = useState('add');
  const [currentPage, setCurrentPage] = useState(1);
  const [accionesPerPage, setAccionesPerPage] = useState(() => Number(localStorage.getItem('acciones_perPage')) || 5);

  const indexOfLast = currentPage * accionesPerPage;
  const indexOfFirst = indexOfLast - accionesPerPage;
  const currentAcciones = acciones.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(acciones.length / accionesPerPage);

  const handlePageSizeChange = (newSize) => { 
    setAccionesPerPage(newSize); 
    setCurrentPage(1); 
    localStorage.setItem('acciones_perPage', newSize); 
  };

  // Lógica de Guardar y Editar
  const handleSave = (formData) => {
    if (modalMode === 'add') {
      const nuevoId = acciones.length > 0 ? Math.max(...acciones.map(a => a.id)) + 1 : 1;
      setAcciones(prev => [...prev, { id: nuevoId, ...formData }]);
    } else {
      setAcciones(prev => prev.map(a => a.id === accionSeleccionada.id ? { ...a, ...formData } : a));
    }
    setIsFormOpen(false);
  };

  // Lógica de Eliminar
  const handleConfirmDelete = () => {
    setAcciones(prev => prev.filter(a => a.id !== accionSeleccionada.id));
    setIsDeleteOpen(false);
  };
  
  const handleOpenAdd = () => { setModalMode('add'); setAccionSeleccionada(null); setIsFormOpen(true); };
  const handleOpenEdit = (accion) => { setModalMode('edit'); setAccionSeleccionada(accion); setIsFormOpen(true); };
  const handleOpenDelete = (accion) => { setAccionSeleccionada(accion); setIsDeleteOpen(true); };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen">
      <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100">
        <div className="flex flex-col md:flex-row items-center gap-4 mb-6 md:mb-10">
          <select className="bg-gray-100 text-gray-600 py-2 md:py-3 px-4 md:px-6 rounded-2xl outline-none w-full md:w-40 font-medium cursor-pointer text-sm md:text-base">
            <option>Todos</option>
          </select>
          
          <div className="relative flex-grow w-full md:w-auto">
            <input 
              type="text" 
              className="w-full bg-gray-100 py-2 md:py-3 pl-10 pr-4 md:pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400 text-sm md:text-base" 
              placeholder="Buscar mantenimiento..." 
            />
            <Search className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          </div>

          <button className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-colors text-sm md:text-base w-full md:w-auto">
            Filtrar
          </button>

          <button 
            onClick={handleOpenAdd} 
            className="flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-all shadow-lg text-sm md:text-base w-full md:w-auto"
          >
            <span className="whitespace-nowrap">Agregar Acción</span> <Plus size={18} />
          </button>
        </div>

        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full border-separate border-spacing-y-4 min-w-[600px]">
            <thead>
              <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
                <th className="py-3 px-6 bg-gray-50 rounded-l-xl text-center whitespace-nowrap">Nombre Mantenimiento</th>
                <th className="py-3 px-6 bg-gray-50 rounded-r-xl text-center whitespace-nowrap">Opciones</th>
              </tr>
            </thead>
            <tbody>
              {currentAcciones.map((accion) => (
                <tr key={accion.id} className="bg-gray-50 group">
                  <td className="py-3 md:py-5 px-6 text-center whitespace-nowrap rounded-l-2xl">
                    <span className="bg-gray-100 text-gray-700 px-6 py-2 rounded-full font-medium text-sm whitespace-nowrap inline-block">{accion.nombre}</span>
                  </td>
                  <td className="py-3 md:py-5 px-6 rounded-r-2xl text-center whitespace-nowrap">
                    <div className="flex justify-center gap-3">
                      <button onClick={() => handleOpenEdit(accion)} className="w-12 h-12 flex items-center justify-center rounded-xl bg-emerald-100 hover:bg-emerald-500 hover:text-white text-emerald-600 transition-all shadow-sm"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => handleOpenDelete(accion)} className="w-12 h-12 flex items-center justify-center rounded-xl bg-rose-100 hover:bg-rose-500 hover:text-white text-rose-600 transition-all shadow-sm"><Trash2 className="w-4 h-4" /></button>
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
          totalRecords={acciones.length} 
          pageSize={accionesPerPage} 
          onPageChange={setCurrentPage} 
          onPageSizeChange={handlePageSizeChange} 
        />
      </div>

      {showModal && accionSeleccionada && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] p-6 md:p-10 relative w-[90%] md:w-[600px] shadow-2xl">
            <button className="absolute top-6 right-6 p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition text-gray-500" onClick={() => setShowModal(false)}><X size={20} /></button>
            <PagoFormulario pago={accionSeleccionada} />
          </div>
        </div>
      )}

      {/* Se vincularon handleSave y handleConfirmDelete */}
      <AccionFormModal 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        mode={modalMode} 
        initialData={accionSeleccionada} 
        onSave={handleSave} 
      />
      <ConfirmDeleteModal 
        isOpen={isDeleteOpen} 
        onClose={() => setIsDeleteOpen(false)} 
        userName={`la acción: ${accionSeleccionada?.nombre}`} 
        onConfirm={handleConfirmDelete} 
      />
    </div>
  );
};

export default AccionesPago;