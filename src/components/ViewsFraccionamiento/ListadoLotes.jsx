import ListLoading from "../ListLoading";
import React, { useState, useEffect } from 'react';
import { getLotes, createLote, updateLote, deleteLote } from '../../services/authServiceTemp';
import LoteFormModal from './LoteFormModal';
import ConfirmDeleteModal from '../ViewsAdministracion/ConfirmDeleteModal';
import { Plus, Pencil, Trash2, Search, UserPlus, MapPin, RefreshCw } from 'lucide-react';
import Pagination from '../Paginacion';
import AsignarPropietarioModal from './AsignarPropiedadModal';
import PlanoPickerModal from './PlanPickerModal';

const normalizar = (valor = '') => valor.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();

const coloresEstatus = {
  disponible: 'bg-emerald-100 text-emerald-800',
  ocupado: 'bg-blue-100 text-blue-800',
  habitada: 'bg-blue-100 text-blue-800',
  reservado: 'bg-violet-100 text-violet-800',
  mantenimiento: 'bg-amber-100 text-amber-800',
  inhabilitado: 'bg-rose-100 text-rose-800',
};

const coloresTipo = {
  propietario: 'bg-indigo-100 text-indigo-800',
  inquilino: 'bg-teal-100 text-teal-800',
  familiar: 'bg-purple-100 text-purple-800',
};

const ListadoLotes = () => {
  const [lotes, setLotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [selectedLote, setSelectedLote] = useState(null);
  const [modalMode, setModalMode] = useState('add');
  const [currentPage, setCurrentPage] = useState(1);
  const [lotesPerPage, setLotesPerPage] = useState(() => Number(localStorage.getItem('lotes_perPage')) || 5);
  const [isPropietarioOpen, setIsPropietarioOpen] = useState(false);
  const [isPlanoPickerOpen, setIsPlanoPickerOpen] = useState(false);
  const [loteRecienCreado, setLoteRecienCreado] = useState(null);

  useEffect(() => {
    fetchLotes();
  }, []);
  const handleOpenPropietario = (lote) => { setSelectedLote(lote); setIsPropietarioOpen(true); };

  const handleOpenPlanoPicker = (lote) => {
    setLoteRecienCreado(lote);
    setIsPlanoPickerOpen(true);
  };
  const fetchLotes = async () => {
    try {
      setLoading(true);
      setLoadError('');
      const res = await getLotes();
      setLotes(res.data);
    } catch (error) {
      setLoadError('No se pudo actualizar el listado. Vuelve a intentarlo.');
      console.error('Error al cargar lotes:', error);
    } finally {
      setLoading(false);
    }
  };

  const indexOfLast = currentPage * lotesPerPage;
  const indexOfFirst = indexOfLast - lotesPerPage;
  const currentLotes = lotes.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(lotes.length / lotesPerPage);

  const handlePageSizeChange = (newSize) => {
    setLotesPerPage(newSize);
    setCurrentPage(1);
    localStorage.setItem('lotes_perPage', newSize);
  };

  const handleSave = async (formData) => {
    try {
      if (modalMode === 'add') {
        const res = await createLote(formData);
        setIsFormOpen(false);
        setLoteRecienCreado(res.data.lote); // guarda el lote recién creado
        setIsPlanoPickerOpen(true);    // abre el picker
      } else {
        await updateLote(selectedLote.id, formData);
        await fetchLotes();
        setIsFormOpen(false);
      }
    } catch (error) {
      console.error('Error al guardar lote:', error);
    }
  };

  const handleConfirmDelete = async () => {
    if (deleting) return;
    setDeleting(true); setDeleteError('');
    try {
      await deleteLote(selectedLote.id);
      await fetchLotes();
      setIsDeleteOpen(false);
    } catch (error) {
      setDeleteError(error.response?.data?.message || 'No se pudo eliminar. Vuelve a intentarlo.');
    } finally { setDeleting(false); }
  };
  const handleOpenEdit = (lote) => { setModalMode('edit'); setSelectedLote(lote); setIsFormOpen(true); };
  const handleOpenDelete = (lote) => { setSelectedLote(lote); setDeleteError(''); setIsDeleteOpen(true); };

  

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen">
      <div aria-busy={loading} className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100 relative min-h-[260px]">
        {loading && <ListLoading overlay />}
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
            onClick={fetchLotes}
            disabled={loading}
            className="flex items-center justify-center gap-2 border border-gray-200 text-gray-600 px-5 py-3 rounded-full hover:bg-gray-50 disabled:opacity-50 disabled:cursor-wait"
            title="Actualizar listado"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            {loading ? 'Actualizando...' : 'Actualizar'}
          </button>

          <button
            onClick={() => { setModalMode('add'); setSelectedLote(null); setIsFormOpen(true); }}
            className="flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-8 py-3 rounded-full font-semibold transition-all shadow-lg text-sm md:text-base w-full md:w-auto"
          >
            Agregar Lote <Plus size={18} />
          </button>
        </div>

        {loadError && <p role="alert" className="text-sm text-rose-600 mb-4">{loadError}</p>}
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full border-separate border-spacing-y-4 text-center min-w-[800px]">
            <thead>
              <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Manzana / Lote</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Adeudo</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Estatus</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Residente actual</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Tipo de residente</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Opciones</th>
              </tr>
            </thead>
            <tbody>
              {currentLotes.map((lote) => (
                <tr key={lote.id} className="bg-gray-50">
                  <td className="py-5 px-6 font-semibold text-gray-700 text-center rounded-l-2xl whitespace-nowrap">
                    {lote.manzana} — Lote {lote.numero}
                    {lote.coordenadas ? <span title="Ubicado en plano" className="text-violet-500"><MapPin size={14} /></span> : <span title="Sin ubicación en plano" className="text-slate-300"><MapPin size={14} /></span> }
                  </td>
                  <td className="py-5 px-6 text-center whitespace-nowrap">
                    {lote.tiene_adeudo
                      ? <span className="bg-rose-100 text-rose-600 px-4 py-1.5 rounded-full text-sm font-medium">Sí</span>
                      : <span className="bg-green-100 text-green-600 px-4 py-1.5 rounded-full text-sm font-medium">
                        No
                      </span>
                    }
                  </td>
                  <td className="py-5 px-6 whitespace-nowrap text-center">
                    <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-medium text-sm ${coloresEstatus[normalizar(lote.status_lote?.nombre)] || 'bg-gray-100 text-gray-700'}`}>
                      <span aria-hidden="true" className="h-2 w-2 rounded-full bg-current" />
                      {lote.status_lote?.nombre ?? '—'}
                    </span>
                  </td>
                  <td className="py-5 px-6 font-medium text-gray-600 text-center whitespace-nowrap">
                    {lote.residente_actual?.nombre || 'Sin residente'}
                  </td>
                  <td className="py-5 px-6 text-center">
                    {lote.residente_actual ? (
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize whitespace-nowrap ${coloresTipo[normalizar(lote.residente_actual.tipo)] || 'bg-gray-100 text-gray-700'}`}>
                        {lote.residente_actual.tipo || 'Sin tipo'}
                      </span>
                    ) : <span className="text-sm text-gray-400">Sin asignar</span>}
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
                      <button onClick={() => handleOpenPlanoPicker(lote)}  className="w-12 h-12 flex items-center justify-center rounded-xl bg-violet-100 hover:bg-violet-500 hover:text-white text-violet-600 transition-all shadow-sm" title="Ubicar en plano">
                        <MapPin size={16} />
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
      <AsignarPropietarioModal isOpen={isPropietarioOpen} onClose={() => setIsPropietarioOpen(false)} lote={selectedLote} onSave={() => { setIsPropietarioOpen(false); fetchLotes(); }}/>
      <LoteFormModal isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} mode={modalMode} initialData={selectedLote} onSave={handleSave} />
      <ConfirmDeleteModal error={deleteError} loading={deleting} isOpen={isDeleteOpen} onClose={() => { if (!deleting) setIsDeleteOpen(false); }} userName={`Lote ${selectedLote?.numero} Mza ${selectedLote?.manzana}`} onConfirm={handleConfirmDelete} />
      <PlanoPickerModal isOpen={isPlanoPickerOpen} lote={loteRecienCreado} onClose={() => { setIsPlanoPickerOpen(false); fetchLotes(); }} onSaved={() => { setIsPlanoPickerOpen(false); fetchLotes(); }}
/>
    </div>
  );
};

export default ListadoLotes;
