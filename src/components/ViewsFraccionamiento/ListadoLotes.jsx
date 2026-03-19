import React, { useState, useEffect } from 'react';
import { LOTES_DATA } from '../../data/mockData';
import LoteFormModal from './LoteFormModal';
import ConfirmDeleteModal from '../ViewsAdministracion/ConfirmDeleteModal';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import Pagination from '../Paginacion';

const ListadoLotes = () => {
  const [lotes, setLotes] = useState(LOTES_DATA);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedLote, setSelectedLote] = useState(null);
  const [modalMode, setModalMode] = useState('add');
  const [currentPage, setCurrentPage] = useState(1);
  const [lotesPerPage, setLotesPerPage] = useState(() => Number(localStorage.getItem('lotes_perPage')) || 5);

  const indexOfLast = currentPage * lotesPerPage;
  const indexOfFirst = indexOfLast - lotesPerPage;
  const currentLotes = lotes.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(lotes.length / lotesPerPage);

  const handlePageSizeChange = (newSize) => { 
    setLotesPerPage(newSize); 
    setCurrentPage(1); 
    localStorage.setItem('lotes_perPage', newSize); 
  };

  const handleSave = (formData) => {
    if (modalMode === 'add') {
      // Validación: Si la lista está vacía, el ID empieza en 1
      const nuevoId = lotes.length > 0 ? Math.max(...lotes.map(l => l.id)) + 1 : 1;
      setLotes(prev => [...prev, { id: nuevoId, ...formData }]);
    } else {
      setLotes(prev => prev.map(l => l.id === selectedLote.id ? { ...l, ...formData } : l));
    }
    setIsFormOpen(false); // <--- Esto faltaba para que se cierre al guardar
  };

  const handleConfirmDelete = () => {
    setLotes(prev => prev.filter(l => l.id !== selectedLote.id));
    setIsDeleteOpen(false);
  };

  const getStatusStyles = (status) => {
    switch (status) {
      case 'Habitada': return 'bg-green-100 text-green-600';
      case 'Disponible': return 'bg-blue-100 text-blue-600';
      case 'En mantenimiento': return 'bg-orange-100 text-orange-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const handleOpenEdit = (lote) => { setModalMode('edit'); setSelectedLote(lote); setIsFormOpen(true); };
  const handleOpenDelete = (lote) => { setSelectedLote(lote); setIsDeleteOpen(true); };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen">
      <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100">
        <div className="flex flex-col md:flex-row items-center gap-4 mb-6 md:mb-10">
          <select className="bg-gray-100 text-gray-600 py-2 md:py-3 px-4 md:px-6 rounded-2xl outline-none w-full md:w-40 font-medium cursor-pointer text-sm md:text-base">
            <option>Todos</option>
            <option>Habitada</option>
            <option>Disponible</option>
            <option>Mantenimiento</option>
          </select>
          
          <div className="relative flex-grow w-full md:w-auto">
            <input 
              type="text" 
              className="w-full bg-gray-100 py-2 md:py-3 pl-10 pr-4 md:pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400 text-sm md:text-base" 
              placeholder="Buscar por manzana o lote..." 
            />
            <Search className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          </div>

          <button className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-colors text-sm md:text-base w-full md:w-auto">
            Filtrar
          </button>

          <button 
            onClick={() => { setModalMode('add'); setSelectedLote(null); setIsFormOpen(true); }} 
            className="flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-8 py-3 rounded-full font-semibold transition-all shadow-lg text-sm md:text-base w-full md:w-auto"
          >
            Agregar Lote <Plus size={18} />
          </button>
        </div>

        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full border-separate border-spacing-y-4 text-center min-w-[800px]">
            <thead>
              <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Ubicación (Lote)</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Fraccionamiento</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Estatus</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Propietario</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Opciones</th>
              </tr>
            </thead>
            <tbody>
              {currentLotes.map((lote) => (
                <tr key={lote.id} className="bg-gray-50">
                  <td className="py-5 px-6 font-semibold text-gray-700 text-center rounded-l-2xl whitespace-nowrap">Lote {lote.lote}</td>
                  <td className="py-5 px-6 font-medium text-gray-600 text-center whitespace-nowrap">{lote.fraccionamiento}</td>
                  <td className="py-5 px-6 whitespace-nowrap text-center">
                    <span className={`px-6 py-2 rounded-full font-medium whitespace-nowrap ${getStatusStyles(lote.estatus)}`}>{lote.estatus}</span>
                  </td>
                  <td className="py-5 px-6 font-medium text-gray-600 text-center whitespace-nowrap">{lote.propietario}</td>
                  <td className="py-5 px-6 rounded-r-2xl">
                    <div className="flex justify-center gap-3">
                      <button onClick={() => handleOpenEdit(lote)} className="w-12 h-12 flex items-center justify-center rounded-xl bg-emerald-100 hover:bg-emerald-500 hover:text-white text-emerald-600 transition-all shadow-sm"><Pencil size={16} /></button>
                      <button onClick={() => handleOpenDelete(lote)} className="w-12 h-12 flex items-center justify-center rounded-xl bg-rose-100 hover:bg-rose-500 hover:text-white text-rose-600 transition-all shadow-sm"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination currentPage={currentPage} totalPages={totalPages} totalRecords={lotes.length} pageSize={lotesPerPage} onPageChange={setCurrentPage} onPageSizeChange={handlePageSizeChange} />
      </div>
      <LoteFormModal isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} mode={modalMode} initialData={selectedLote} onSave={handleSave} />
      <ConfirmDeleteModal isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)} userName={`Lote ${selectedLote?.lote} de la Mza ${selectedLote?.manzana}`} onConfirm={handleConfirmDelete} />
    </div>
  );
};

export default ListadoLotes;