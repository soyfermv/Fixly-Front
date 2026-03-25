import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Search, Loader2 } from 'lucide-react';
import ConceptoFormModal from './ConceptoFormModal';
import ConfirmDeleteModal from '../ViewsAdministracion/ConfirmDeleteModal';
import Pagination from '../Paginacion';
// Importamos los servicios reales
import {
  getConceptosPago,
  createConceptoPago,
  updateConceptoPago,
  deleteConceptoPago,
} from '../../services/authServiceTemp';

const ConceptoPagos = () => {
  const [conceptos, setConceptos] = useState([]); // Iniciamos vacío
  const [loading, setLoading] = useState(false);
  const [conceptoSeleccionado, setConceptoSeleccionado] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [currentPage, setCurrentPage] = useState(1);
  const [conceptosPerPage, setConceptosPerPage] = useState(
    () => Number(localStorage.getItem('conceptos_perPage')) || 5
  );

  // 1. Cargar datos del servidor al montar
  useEffect(() => {
    fetchConceptos();
  }, []);

  const fetchConceptos = async () => {
    setLoading(true);
    try {
      const res = await getConceptosPago();
      setConceptos(res.data);
    } catch (error) {
      console.error('Error al cargar conceptos:', error);
    } finally {
      setLoading(false);
    }
  };

  const indexOfLast = currentPage * conceptosPerPage;
  const indexOfFirst = indexOfLast - conceptosPerPage;
  const currentConceptos = conceptos.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(conceptos.length / conceptosPerPage);

  const handlePageSizeChange = (newSize) => {
    setConceptosPerPage(newSize);
    setCurrentPage(1);
    localStorage.setItem('conceptos_perPage', newSize);
  };

  // 2. Lógica para Guardar y Editar en el Servidor
  const handleSave = async (formData) => {
    try {
      if (modalMode === 'add') {
        await createConceptoPago(formData);
      } else {
        await updateConceptoPago(conceptoSeleccionado.id, formData);
      }
      await fetchConceptos(); // Refrescar lista
      setIsFormOpen(false);
    } catch (error) {
      console.error('Error al guardar concepto:', error);
    }
  };

  // 3. Lógica para Eliminar en el Servidor
  const handleConfirmDelete = async () => {
    try {
      if (conceptoSeleccionado) {
        await deleteConceptoPago(conceptoSeleccionado.id);
        await fetchConceptos();
      }
      setIsDeleteOpen(false);
    } catch (error) {
      console.error('Error al eliminar concepto:', error);
    }
  };

  const handleOpenAdd = () => { setModalMode('add'); setConceptoSeleccionado(null); setIsFormOpen(true); };
  const handleOpenEdit = (concepto) => { setModalMode('edit'); setConceptoSeleccionado(concepto); setIsFormOpen(true); };
  const handleOpenDelete = (concepto) => { setConceptoSeleccionado(concepto); setIsDeleteOpen(true); };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen">
      <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100 relative">
        
        {/* Indicador de carga */}
        {loading && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] z-10 flex items-center justify-center rounded-[2rem]">
            <Loader2 className="animate-spin text-[#1632A6]" size={40} />
          </div>
        )}

        <div className="flex flex-col md:flex-row items-center gap-4 mb-6 md:mb-10">
          <select className="bg-gray-100 text-gray-600 py-2 md:py-3 px-4 md:px-6 rounded-2xl outline-none w-full md:w-48 font-medium cursor-pointer text-sm md:text-base">
            <option value="">Todos</option>
            <option value="mensual">Mensual</option>
            <option value="anual">Anual</option>
          </select>

          <div className="relative flex-grow w-full md:w-auto">
            <input
              type="text"
              className="w-full bg-gray-100 py-2 md:py-3 pl-10 pr-4 md:pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400 text-sm md:text-base"
              placeholder="Buscar por descripción..."
            />
            <Search className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          </div>

          <button className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-colors text-sm md:text-base w-full md:w-auto">
            Filtrar
          </button>

          <button
            onClick={handleOpenAdd}
            className="flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-6 py-2 md:py-3 rounded-full font-semibold transition-all shadow-lg text-sm md:text-base w-full md:w-auto"
          >
            <span className="whitespace-nowrap">Agregar concepto</span> <Plus size={18} />
          </button>
        </div>

        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full border-separate border-spacing-y-4 text-center min-w-[1100px]">
            <thead>
              <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
                <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Nombre</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Descripción</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Monto base</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Periodicidad</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Día cobro</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Recargo</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Días gracia</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Opciones</th>
              </tr>
            </thead>
            <tbody>
              {currentConceptos.map((concepto) => (
                <tr key={concepto.id} className="bg-gray-50 transition-colors">
                  <td className="py-5 px-6 font-semibold text-gray-700 whitespace-nowrap rounded-l-2xl">
                    {concepto.nombre}
                  </td>

                  <td className="py-5 px-6 font-medium text-gray-600 max-w-[180px]">
                    <div className="relative group inline-block cursor-default">
                      <span className="block truncate max-w-[160px] border-b border-dashed border-gray-300 text-sm">
                        {concepto.descripcion}
                      </span>
                      <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64
                                      bg-gray-800 text-white text-xs rounded-xl px-3 py-2 shadow-lg
                                      opacity-0 group-hover:opacity-100 transition-opacity duration-200
                                      pointer-events-none text-left normal-case font-normal">
                        {concepto.descripcion}
                        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4
                                        border-transparent border-t-gray-800" />
                      </div>
                    </div>
                  </td>

                  <td className="py-5 px-6 font-semibold text-gray-700 whitespace-nowrap">
                    ${Number(concepto.monto_base).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </td>

                  <td className="py-5 px-6 whitespace-nowrap">
                    <span className="px-4 py-1 rounded-full text-sm font-medium inline-block bg-blue-100 text-blue-800 capitalize">
                      {concepto.periodicidad || '---'}
                    </span>
                  </td>

                  <td className="py-5 px-6 font-medium text-gray-600 whitespace-nowrap">
                    Día {concepto.dia_cobro}
                  </td>

                  <td className="py-5 px-6 font-medium text-gray-600 whitespace-nowrap">
                    ${Number(concepto.recargo).toFixed(2)}
                  </td>

                  <td className="py-5 px-6 font-medium text-gray-600 whitespace-nowrap">
                    {concepto.dias_gracia} días
                  </td>

                  <td className="py-5 px-6 rounded-r-2xl whitespace-nowrap">
                    <div className="flex justify-center gap-3">      
                      <button onClick={() => handleOpenEdit(concepto)} className="w-10 h-10 flex items-center justify-center rounded-xl bg-emerald-100 hover:bg-emerald-500 hover:text-white text-emerald-600 transition-all shadow-sm"><Pencil size={16} /></button>
                      <button onClick={() => handleOpenDelete(concepto)} className="w-10 h-10 flex items-center justify-center rounded-xl bg-rose-100 hover:bg-rose-500 hover:text-white text-rose-600 transition-all shadow-sm"><Trash2 size={16} /></button>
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
          totalRecords={conceptos.length}
          pageSize={conceptosPerPage}
          onPageChange={setCurrentPage}
          onPageSizeChange={handlePageSizeChange}
        />
      </div>

      <ConceptoFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        mode={modalMode}
        initialData={conceptoSeleccionado}
        onSave={handleSave}
      />

      <ConfirmDeleteModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        userName={`el concepto "${conceptoSeleccionado?.nombre}"`}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default ConceptoPagos;