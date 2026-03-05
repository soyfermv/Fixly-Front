import React, { useState } from 'react';
import { LOTES_DATA } from '../../data/mockData';
import LoteFormModal from './LoteFormModal';
import ConfirmDeleteModal from '../ViewsAdministracion/ConfirmDeleteModal';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import Pagination from '../Paginacion';

const ListadoLotes = () => {
  const [lotes] = useState(LOTES_DATA);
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

  const handlePageSizeChange = (newSize) => { setLotesPerPage(newSize); setCurrentPage(1); localStorage.setItem('lotes_perPage', newSize); };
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
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-gray-800 tracking-tight uppercase">Lotes / Viviendas</h2>
        <button onClick={() => { setModalMode('add'); setSelectedLote(null); setIsFormOpen(true); }} className="flex items-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-8 py-3 rounded-full font-semibold transition-all shadow-lg">
          Agregar Lote <Plus size={18} />
        </button>
      </div>
      <div className="bg-white rounded-[2rem] p-8 md:p-10 shadow-xl border border-gray-100">
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-y-4 text-center min-w-[800px]">
            <thead>
              <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Ubicación (Mza/Lt)</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Fraccionamiento</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Estatus</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Opciones</th>
              </tr>
            </thead>
            <tbody>
              {currentLotes.map((lote) => (
                <tr key={lote.id} className="bg-gray-50">
                  <td className="py-5 px-6 font-semibold text-gray-700 text-center rounded-l-2xl whitespace-nowrap">Mza {lote.manzana} Lote {lote.lote}</td>
                  <td className="py-5 px-6 font-medium text-gray-600 text-center whitespace-nowrap">{lote.fraccionamiento}</td>
                  <td className="py-5 px-6 whitespace-nowrap">
                    <span className={`px-6 py-2 rounded-full font-medium whitespace-nowrap ${getStatusStyles(lote.estatus)}`}>{lote.estatus}</span>
                  </td>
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
      <LoteFormModal isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} mode={modalMode} initialData={selectedLote} />
      <ConfirmDeleteModal isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)} userName={`Lote ${selectedLote?.lote} de la Mza ${selectedLote?.manzana}`} />
    </div>
  );
};

export default ListadoLotes;