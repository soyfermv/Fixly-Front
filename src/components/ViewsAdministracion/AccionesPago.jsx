import React, { useState, useEffect } from 'react';
import { Search, Pencil, Trash2, Plus, Loader2 } from 'lucide-react';
import AccionFormModal from './AccionFormModal';
import ConfirmDeleteModal from './ConfirmDeleteModal';
import Pagination from '../Paginacion';
import {
  getAcciones,
  createAccion,
  updateAccion,
  deleteAccion,
} from '../../services/authServiceTemp';

const AccionesPago = () => {
  const [acciones, setAcciones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [accionSeleccionada, setAccionSeleccionada] = useState(null);
  const [modalMode, setModalMode] = useState('add');
  const [currentPage, setCurrentPage] = useState(1);
  const [accionesPerPage, setAccionesPerPage] = useState(
    () => Number(localStorage.getItem('acciones_perPage')) || 5
  );

  const fetchAccionesInicial = async () => {
    setLoading(true);
    try {
      const res = await getAcciones();
      setAcciones(res.data);
    } catch (error) {
      console.error('Error al cargar acciones:', error);
    } finally {
      setLoading(false);
    }
  };

  const refrescarAcciones = async () => {
    try {
      const res = await getAcciones();
      setAcciones(res.data);
    } catch (error) {
      console.error('Error al refrescar:', error);
    }
  };

  useEffect(() => {
    fetchAccionesInicial();
  }, []);

  const totalPages = Math.ceil(acciones.length / accionesPerPage);

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [acciones, totalPages]);

  const handlePageSizeChange = (newSize) => {
    setAccionesPerPage(newSize);
    setCurrentPage(1);
    localStorage.setItem('acciones_perPage', newSize);
  };

  const handleSave = async (formData) => {
    setIsSaving(true);
    try {
      if (modalMode === 'add') {
        await createAccion({ nombre: formData.nombre });
      } else {
        await updateAccion(accionSeleccionada.id, { nombre: formData.nombre });
      }
      await refrescarAcciones();
      setIsFormOpen(false);
    } catch (error) {
      console.error('Error al guardar acción:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    setIsSaving(true);
    try {
      await deleteAccion(accionSeleccionada.id);
      await refrescarAcciones();
      setIsDeleteOpen(false);
    } catch (error) {
      console.error('Error al eliminar acción:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenAdd = () => { setModalMode('add'); setAccionSeleccionada(null); setIsFormOpen(true); };
  const handleOpenEdit = (accion) => { setModalMode('edit'); setAccionSeleccionada(accion); setIsFormOpen(true); };
  const handleOpenDelete = (accion) => { setAccionSeleccionada(accion); setIsDeleteOpen(true); };

  const indexOfLast = currentPage * accionesPerPage;
  const indexOfFirst = indexOfLast - accionesPerPage;
  const currentAcciones = acciones.slice(indexOfFirst, indexOfLast);

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen">
      <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100 relative overflow-hidden">
        
        {loading && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] z-[60] flex items-center justify-center rounded-[2rem]">
            <Loader2 className="animate-spin text-[#1632A6]" size={40} />
          </div>
        )}

        <div className="flex flex-col md:flex-row items-center gap-4 mb-6 md:mb-10">
          <select className="bg-gray-100 text-gray-600 py-2 md:py-3 px-4 md:px-6 rounded-2xl outline-none w-full md:w-40 font-medium cursor-pointer text-sm md:text-base">
            <option>Todos</option>
          </select>
          <div className="relative flex-grow w-full md:w-auto">
            <input
              type="text"
              className="w-full bg-gray-100 py-2 md:py-3 pl-10 pr-4 md:pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400 text-sm md:text-base"
              placeholder="Buscar acción..."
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
          totalRecords={acciones.length}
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
        isLoading={isSaving}
      />
      <ConfirmDeleteModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        userName={`la acción: ${accionSeleccionada?.nombre}`}
        onConfirm={handleConfirmDelete}
        isLoading={isSaving}
      />
    </div>
  );
};

export default AccionesPago;