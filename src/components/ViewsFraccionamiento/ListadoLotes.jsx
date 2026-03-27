import React, { useState, useEffect } from 'react';
import { getLotes, createLote, updateLote, deleteLote } from '../../services/authServiceTemp';
import LoteFormModal from './LoteFormModal';
import ConfirmDeleteModal from '../ViewsAdministracion/ConfirmDeleteModal';
// 1. Importamos Loader2 👇
import { Plus, Pencil, Trash2, Search, UserPlus, Loader2 } from 'lucide-react';
import Pagination from '../Paginacion';
import AsignarPropietarioModal from './AsignarPropiedadModal';

const ListadoLotes = () => {
  const [lotes, setLotes] = useState([]);
  const [loading, setLoading] = useState(false); // 2. Iniciamos en false para evitar el flash blanco 👇
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedLote, setSelectedLote] = useState(null);
  const [modalMode, setModalMode] = useState('add');
  const [currentPage, setCurrentPage] = useState(1);
  const [lotesPerPage, setLotesPerPage] = useState(() => Number(localStorage.getItem('lotes_perPage')) || 5);
  const [isPropietarioOpen, setIsPropietarioOpen] = useState(false);

  useEffect(() => {
    fetchLotesInicial();
  }, []);

  // CARGA INICIAL: Con spinner gigante
  const fetchLotesInicial = async () => {
    setLoading(true);
    try {
      const res = await getLotes();
      setLotes(res.data);
    } catch (error) {
      console.error('Error al cargar lotes:', error);
    } finally {
      setLoading(false);
    }
  };

  // REFRESCAR EN SILENCIO: Sin spinner gigante
  const refrescarLotes = async () => {
    try {
      const res = await getLotes();
      setLotes(res.data);
    } catch (error) {
      console.error('Error al refrescar lotes:', error);
    }
  };

  const handleOpenPropietario = (lote) => { setSelectedLote(lote); setIsPropietarioOpen(true); };

  const handleSave = async (formData) => {
    try {
      if (modalMode === 'add') {
        await createLote(formData);
      } else {
        await updateLote(selectedLote.id, formData);
      }
      await refrescarLotes(); // Actualización silenciosa
      setIsFormOpen(false);
    } catch (error) {
      console.error('Error al guardar lote:', error);
    }
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteLote(selectedLote.id);
      await refrescarLotes();
      setIsDeleteOpen(false);
    } catch (error) {
      if (error.response?.status === 422) {
        alert(error.response.data.message);
      } else {
        console.error('Error al eliminar lote:', error);
      }
    }
  };

  const handleOpenEdit = (lote) => { setModalMode('edit'); setSelectedLote(lote); setIsFormOpen(true); };
  const handleOpenDelete = (lote) => { setSelectedLote(lote); setIsDeleteOpen(true); };

  const indexOfLast = currentPage * lotesPerPage;
  const indexOfFirst = indexOfLast - lotesPerPage;
  const currentLotes = lotes.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(lotes.length / lotesPerPage);

  const handlePageSizeChange = (newSize) => {
    setLotesPerPage(newSize);
    setCurrentPage(1);
    localStorage.setItem('lotes_perPage', newSize);
  };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen">
      {/* 3. Agregamos "relative" y "overflow-hidden" al contenedor 👇 */}
      <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100 relative overflow-hidden">
        
        {/* 4. Overlay de carga profesional 👇 */}
        {loading && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] z-[60] flex items-center justify-center rounded-[2rem]">
            <Loader2 className="animate-spin text-[#1632A6]" size={40} />
          </div>
        )}

        <div className="flex flex-col md:flex-row items-center gap-4 mb-6 md:mb-10">
          <select className="bg-gray-100 text-gray-600 py-2 md:py-3 px-4 md:px-6 rounded-2xl outline-none w-full md:w-40 font-medium cursor-pointer text-sm md:text-base">
            <option>Todos</option>
            <option>Habitada</option>
            <option>Disponible</option>
            <option>Mantenimiento</option>
          </select>

          <div className="relative flex-grow w-full md:w-auto">
            <input type="text"
              className="w-full bg-gray-100 py-2 md:py-3 pl-10 pr-4 md:pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400 text-sm md:text-base"
              placeholder="Buscar por manzana o lote..." />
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
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Manzana / Lote</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Adeudo</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Estatus</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Propietario</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Opciones</th>
              </tr>
            </thead>
            <tbody>
              {currentLotes.map((lote) => (
                <tr key={lote.id} className="bg-gray-50">
                  <td className="py-5 px-6 font-semibold text-gray-700 text-center rounded-l-2xl whitespace-nowrap">
                    {lote.manzana} — Lote {lote.numero}
                  </td>
                  <td className="py-5 px-6 text-center whitespace-nowrap">
                    {lote.tiene_adeudo
                      ? <span className="bg-rose-100 text-rose-600 px-4 py-1.5 rounded-full text-sm font-medium">Sí</span>
                      : <span className="bg-green-100 text-green-600 px-4 py-1.5 rounded-full text-sm font-medium">No</span>
                    }
                  </td>
                  <td className="py-5 px-6 whitespace-nowrap text-center">
                    <span className="bg-gray-100 text-gray-700 px-6 py-2 rounded-full font-medium text-sm">
                      {lote.status_lote?.nombre ?? '—'}
                    </span>
                  </td>
                  <td className="py-5 px-6 font-medium text-gray-600 text-center whitespace-nowrap">
                    {lote.propietario
                      ? `${lote.propietario?.usuario?.nombre} ${lote.propietario?.usuario?.apellido_paterno}`
                      : 'Sin propietario'}
                  </td>
                  <td className="py-5 px-6 rounded-r-2xl">
                    <div className="flex justify-center gap-3">
                      <button onClick={() => handleOpenPropietario(lote)} className="w-12 h-12 flex items-center justify-center rounded-xl bg-blue-100 hover:bg-blue-500 hover:text-white text-blue-600 transition-all shadow-sm" title="Asignar propietario">
                        <UserPlus size={16} />
                      </button>
                      <button onClick={() => handleOpenEdit(lote)} className="w-12 h-12 flex items-center justify-center rounded-xl bg-emerald-100 hover:bg-emerald-500 hover:text-white text-emerald-600 transition-all shadow-sm">
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => handleOpenDelete(lote)} className="w-12 h-12 flex items-center justify-center rounded-xl bg-rose-100 hover:bg-rose-500 hover:text-white text-rose-600 transition-all shadow-sm">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Pagination currentPage={currentPage} totalPages={totalPages} totalRecords={lotes.length} pageSize={lotesPerPage} onPageChange={setCurrentPage} onPageSizeChange={handlePageSizeChange} />
      </div>

      <AsignarPropietarioModal isOpen={isPropietarioOpen} onClose={() => setIsPropietarioOpen(false)} lote={selectedLote} onSave={() => { setIsPropietarioOpen(false); refrescarLotes(); }} />
      <LoteFormModal isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} mode={modalMode} initialData={selectedLote} onSave={handleSave} />
      <ConfirmDeleteModal isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)} userName={`Lote ${selectedLote?.numero} Mza ${selectedLote?.manzana}`} onConfirm={handleConfirmDelete} />
    </div>
  );
};

export default ListadoLotes;