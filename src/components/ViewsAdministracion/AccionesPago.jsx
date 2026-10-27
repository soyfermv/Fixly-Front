import ListLoading from "../ListLoading";
import AsyncButton from "../AsyncButton";
import React, { useState, useEffect } from 'react';
import { Search, Pencil, Trash2, Plus } from 'lucide-react';
import AccionFormModal from './AccionFormModal';
import ConfirmDeleteModal from './ConfirmDeleteModal';
import Pagination from '../Paginacion';
import { showMessage } from '../../Utils/systemMessages';
import {
  getAcciones,
  createAccion,
  updateAccion,
  deleteAccion,
} from '../../services/authServiceTemp';

const AccionesPago = () => {
  const [acciones, setAcciones] = useState([]);
  const [loadingTable, setLoadingTable] = useState(false);
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const filteredAcciones = acciones.filter(item => item.nombre.toLowerCase().includes(search.trim().toLowerCase()));
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [accionSeleccionada, setAccionSeleccionada] = useState(null);
  const [modalMode, setModalMode] = useState('add');
  const [currentPage, setCurrentPage] = useState(1);
  const [accionesPerPage, setAccionesPerPage] = useState(
    () => Number(localStorage.getItem('acciones_perPage')) || 5
  );
  const totalPages = Math.ceil(filteredAcciones.length / accionesPerPage);

  useEffect(() => {
    fetchAcciones();
  }, []);

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const fetchAcciones = async () => {
    setLoadingTable(true);
    try {
      const res = await getAcciones();
      setAcciones(res.data);
    } catch (error) {
      console.error('Error al cargar acciones:', error);
      showMessage('No se pudieron cargar las acciones.', { variant: 'error' });
    } finally {
      setLoadingTable(false);
    }
  };

  const indexOfLast = currentPage * accionesPerPage;
  const indexOfFirst = indexOfLast - accionesPerPage;
  const currentAcciones = filteredAcciones.slice(indexOfFirst, indexOfLast);

  const handlePageSizeChange = (newSize) => {
    setAccionesPerPage(newSize);
    setCurrentPage(1);
    localStorage.setItem('acciones_perPage', newSize);
  };

  const handleSave = async (formData) => {
    try {
      if (modalMode === 'add') {
        await createAccion({ nombre: formData.nombre });
      } else {
        await updateAccion(accionSeleccionada.id, { nombre: formData.nombre });
      }
      await fetchAcciones();
      setIsFormOpen(false);
    } catch (error) {
      console.error('Error al guardar acción:', error);
      showMessage(error.response?.data?.message || 'No se pudo guardar la acción.', { variant: 'error' });
    }
  };

  const handleConfirmDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteAccion(accionSeleccionada.id);
      await fetchAcciones();
      setIsDeleteOpen(false);
    } catch (error) {
      console.error('Error al eliminar acción:', error);
      setDeleteError(error.response?.data?.message || 'No se pudo eliminar la acción.');
    } finally { setDeleting(false); }
  };

  const handleOpenAdd = () => { setModalMode('add'); setAccionSeleccionada(null); setIsFormOpen(true); };
  const handleOpenEdit = (accion) => { setModalMode('edit'); setAccionSeleccionada(accion); setIsFormOpen(true); };
  const handleOpenDelete = (accion) => { setAccionSeleccionada(accion); setDeleteError(''); setIsDeleteOpen(true); };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen">
      <div aria-busy={loadingTable} className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100 relative min-h-[260px]">
        {loadingTable && <ListLoading overlay />}
        <div className="flex flex-col md:flex-row items-center gap-4 mb-6 md:mb-10">
          <select className="bg-gray-100 text-gray-600 py-2 md:py-3 px-4 md:px-6 rounded-2xl outline-none w-full md:w-40 font-medium cursor-pointer text-sm md:text-base">
            <option>Todos</option>
          </select>
          <div className="relative flex-grow w-full md:w-auto">
            <input
              type="text"
              value={search}
              onChange={event => { setSearch(event.target.value); setCurrentPage(1); }}
              className="w-full bg-gray-100 py-2 md:py-3 pl-10 pr-4 md:pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400 text-sm md:text-base"
              placeholder="Buscar acción..."
            />
            <Search className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          </div>
          <AsyncButton loadingLabel="Actualizando..." onClick={fetchAcciones} disabled={loadingTable} className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-colors text-sm md:text-base w-full md:w-auto disabled:opacity-50">
            Actualizar
          </AsyncButton>
          <button
            onClick={handleOpenAdd}
            className="flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-all shadow-lg text-sm md:text-base w-full md:w-auto"
          >
            <span className="whitespace-nowrap">Agregar Acción</span> <Plus size={18} />
          </button>
        </div>

        <div className="relative overflow-x-auto scrollbar-hide">
          
          <table className="w-full border-separate border-spacing-y-4 min-w-[600px]">
            <thead>
              <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
                <th className="py-3 px-6 bg-gray-50 rounded-l-xl text-center whitespace-nowrap">Nombre Acción</th>
                <th className="py-3 px-6 bg-gray-50 rounded-r-xl text-center whitespace-nowrap">Opciones</th>
              </tr>
            </thead>
            <tbody>
              {currentAcciones.map((accion) => (
                <tr key={accion.id} className="bg-gray-50 group">
                  <td className="py-3 md:py-5 px-6 text-center whitespace-nowrap rounded-l-2xl">
                    <span className="bg-gray-100 text-gray-700 px-6 py-2 rounded-full font-medium text-sm inline-block">
                      {accion.nombre}
                    </span>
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
          totalRecords={filteredAcciones.length}
          pageSize={accionesPerPage}
          onPageChange={setCurrentPage}
          onPageSizeChange={handlePageSizeChange}
        />
      </div>

      <AccionFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        mode={modalMode}
        initialData={accionSeleccionada ? { nombre: accionSeleccionada.nombre } : null}
        onSave={handleSave}
      />
      <ConfirmDeleteModal
        isOpen={isDeleteOpen}
        onClose={() => { if (!deleting) setIsDeleteOpen(false); }}
        loading={deleting}
        error={deleteError}
        userName={`la acción: ${accionSeleccionada?.nombre}`}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default AccionesPago;
