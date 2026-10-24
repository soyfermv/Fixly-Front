import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Pencil, Trash2, Search, Loader2, Users, RotateCcw, FileText, Wallet } from 'lucide-react';
import ConceptoFormModal from './ConceptoFormModal';
import ConfirmDeleteModal from '../ViewsAdministracion/ConfirmDeleteModal';
import AsignarLotesModal from './AsignarLotesModal';
import Pagination from '../Paginacion';
import CargoPago from './CargoPago';
import ListadoPagos from './ListadoPagos';

// Servicios
import {
  getConceptosPago,
  createConceptoPago,
  updateConceptoPago,
  deleteConceptoPago,
} from '../../services/authServiceTemp';

const TABS = [
  { key: 'conceptos', label: 'Conceptos' },
  { key: 'cargos', label: 'Cargo pago' },
  { key: 'pagos', label: 'Pagos' },
];

// Nombres del concepto de reportes usados por el backend, incluida la versión histórica.
const esConceptoReporte = (concepto) =>
  ['comision por gestion de reporte', 'comision por reporte'].includes(
    (concepto.nombre || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase()
  );

const ConceptoPagos = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'conceptos';

  const [conceptos, setConceptos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [conceptoSeleccionado, setConceptoSeleccionado] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [currentPage, setCurrentPage] = useState(1);
  const [conceptosPerPage, setConceptosPerPage] = useState(
    () => Number(localStorage.getItem('conceptos_perPage')) || 5
  );
  const [statusFilter, setStatusFilter] = useState('activos');
  const [periodicidadFilter, setPeriodicidadFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (activeTab === 'conceptos') {
      fetchConceptos();
    }
  }, [activeTab]);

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
  const isActivo = (concepto) => concepto.activo !== false && concepto.activo !== 0;
  const conceptosFiltrados = conceptos.filter((concepto) => {
    const activo = isActivo(concepto);
    const matchesStatus = statusFilter === 'todos' || (statusFilter === 'activos' && activo) || (statusFilter === 'inactivos' && !activo);
    const matchesPeriodicidad = !periodicidadFilter || concepto.periodicidad?.toLowerCase() === periodicidadFilter;
    const matchesSearch = !searchQuery || `${concepto.nombre || ''} ${concepto.descripcion || ''}`.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesPeriodicidad && matchesSearch;
  });
  const currentConceptos = conceptosFiltrados.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(conceptosFiltrados.length / conceptosPerPage);

  const handlePageSizeChange = (newSize) => {
    setConceptosPerPage(newSize);
    setCurrentPage(1);
    localStorage.setItem('conceptos_perPage', newSize);
  };

  const handleSave = async (formData) => {
    setLoading(true);
    try {
      if (modalMode === 'add') {
        await createConceptoPago(formData);
      } else {
        await updateConceptoPago(conceptoSeleccionado.id, formData);
      }
      setIsFormOpen(false);
      await fetchConceptos();
    } catch (error) {
      console.error('Error al guardar concepto:', error);
    } finally {
      setLoading(false);
    }
  };
  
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

  const handleReactivate = async (concepto) => {
    try {
      await updateConceptoPago(concepto.id, { activo: true });
      await fetchConceptos();
    } catch (error) {
      console.error('Error al reactivar concepto:', error);
    }
  };

  const handleOpenAdd = () => { setModalMode('add'); setConceptoSeleccionado(null); setIsFormOpen(true); };
  const handleOpenEdit = (concepto) => { setModalMode('edit'); setConceptoSeleccionado(concepto); setIsFormOpen(true); };
  const handleOpenDelete = (concepto) => { setConceptoSeleccionado(concepto); setIsDeleteOpen(true); };
  const handleOpenAssign = (concepto) => {
    setConceptoSeleccionado(concepto);
    setIsAssignOpen(true);
  };

  return (
    <div className="w-full bg-gray-100 min-h-screen">
      {/* ── Tabs ── */}
      <div className="px-4 md:px-6 pt-4 md:pt-6">
        <div className="flex gap-2 bg-white rounded-2xl p-1.5 shadow-sm border border-gray-100 w-fit">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setSearchParams({ tab: tab.key })}
              className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition-all ${activeTab === tab.key
                ? 'bg-[#1632A6] text-white shadow-md'
                : 'text-gray-500 hover:bg-gray-100'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Vistas según tab ── */}
      {activeTab === 'pagos' && <ListadoPagos />}
      {activeTab === 'cargos' && <CargoPago />}

      {/* ── Vista Conceptos ── */}
      {activeTab === 'conceptos' && (
        <div className="p-4 md:p-6">
          <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100 relative">
            {loading && (
              <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] z-10 flex items-center justify-center rounded-[2rem]">
                <Loader2 className="animate-spin text-[#1632A6]" size={40} />
              </div>
            )}

            <div className="flex flex-col md:flex-row items-center gap-4 mb-6 md:mb-10">
              <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }} className="bg-gray-100 text-gray-600 py-2 md:py-3 px-4 md:px-6 rounded-2xl outline-none w-full md:w-48 font-medium cursor-pointer text-sm md:text-base">
                <option value="activos">Activos</option>
                <option value="inactivos">Inactivos</option>
                <option value="todos">Todos</option>
              </select>
              <select value={periodicidadFilter} onChange={(e) => { setPeriodicidadFilter(e.target.value); setCurrentPage(1); }} className="bg-gray-100 text-gray-600 py-2 md:py-3 px-4 md:px-6 rounded-2xl outline-none w-full md:w-48 font-medium cursor-pointer text-sm md:text-base">
                <option value="">Todas las frecuencias</option>
                <option value="mensual">Mensual</option>
                <option value="bimestral">Bimestral</option>
                <option value="trimestral">Trimestral</option>
                <option value="semestral">Semestral</option>
                <option value="anual">Anual</option>
                <option value="unico">Único</option>
              </select>

              <div className="relative flex-grow w-full md:w-auto">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                  className="w-full bg-gray-100 py-2 md:py-3 pl-10 pr-4 md:pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400 text-sm md:text-base"
                  placeholder="Buscar por descripción..."
                />
                <Search className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              </div>

              <button
                onClick={handleOpenAdd}
                className="flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-6 py-2 md:py-3 rounded-full font-semibold transition-all shadow-lg text-sm md:text-base w-full md:w-auto"
              >
                <span className="whitespace-nowrap">Agregar concepto</span> <Plus size={18} />
              </button>
            </div>

            <div className="mb-3 flex flex-wrap gap-3 text-xs font-semibold" aria-label="Tipos de concepto">
              <span className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-purple-50 px-3 py-1.5 text-purple-800"><FileText size={14} />Reportes</span>
              <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 text-teal-800"><Wallet size={14} />Cuotas del fraccionamiento</span>
            </div>
            <div className="overflow-x-auto scrollbar-hide">
              <table className="w-full border-separate border-spacing-y-4 text-center min-w-[1100px]">
                <thead>
                  <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
                    <th className="py-3 px-6 bg-gray-50 rounded-xl">Nombre</th>
                    <th className="py-3 px-6 bg-gray-50 rounded-xl">Descripción</th>
                    <th className="py-3 px-6 bg-gray-50 rounded-xl">Monto base</th>
                    <th className="py-3 px-6 bg-gray-50 rounded-xl">Periodicidad</th>
                    <th className="py-3 px-6 bg-gray-50 rounded-xl">Día cobro</th>
                    <th className="py-3 px-6 bg-gray-50 rounded-xl">Recargo</th>
                    <th className="py-3 px-6 bg-gray-50 rounded-xl">Días gracia</th>
                    <th className="py-3 px-6 bg-gray-50 rounded-xl">Opciones</th>
                  </tr>
                </thead>
                <tbody>
                  {currentConceptos.map((concepto) => {
                    const esReporte = esConceptoReporte(concepto);
                    const Icono = esReporte ? FileText : Wallet;
                    return (
                    <tr key={concepto.id} className={esReporte ? 'bg-purple-50/60 text-slate-700' : 'bg-teal-50/60 text-slate-700'}>
                      <td className={`py-5 px-6 rounded-l-2xl border-l-4 ${esReporte ? 'border-purple-400' : 'border-teal-400'}`}>
                        <div className="flex items-center gap-3 text-left">
                          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${esReporte ? 'bg-purple-100 text-purple-700' : 'bg-teal-100 text-teal-700'}`}><Icono size={19} /></span>
                          <div>
                            <p className="font-semibold text-slate-800">{concepto.nombre}</p>
                            <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${esReporte ? 'bg-purple-100 text-purple-800' : 'bg-teal-100 text-teal-800'}`}>
                              {esReporte ? 'Reporte' : 'Cuota del fraccionamiento'}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-5 px-6">{concepto.descripcion}</td>
                      <td className="py-5 px-6">${concepto.monto_base}</td>
                      <td className="py-5 px-6 capitalize">{concepto.periodicidad || 'mensual'}</td>
                      <td className="py-5 px-6">Día {concepto.dia_cobro || 1}</td>
                      <td className="py-5 px-6">${concepto.recargo}</td>
                      <td className="py-5 px-6">{concepto.dias_gracia} días</td>
                      <td className="py-5 px-6 rounded-r-2xl whitespace-nowrap">
                        <div className="flex justify-center gap-3">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${isActivo(concepto) ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
                            {isActivo(concepto) ? 'Activo' : 'Inactivo'}
                          </span>
                          <button
                            onClick={() => handleOpenAssign(concepto)}
                            title="Asignar a lotes"
                            className="w-10 h-10 flex items-center justify-center rounded-xl 
                                     bg-blue-100 hover:bg-[#1632A6] hover:text-white 
                                     text-[#1632A6] transition-all shadow-sm"
                          >
                            <Users size={16} />
                          </button>

                          <button
                            onClick={() => handleOpenEdit(concepto)}
                            className="w-10 h-10 flex items-center justify-center rounded-xl 
                                     bg-emerald-100 hover:bg-emerald-500 hover:text-white 
                                     text-emerald-600 transition-all shadow-sm"
                          >
                            <Pencil size={16} />
                          </button>

                          {isActivo(concepto) ? <button
                            onClick={() => handleOpenDelete(concepto)}
                            className="w-10 h-10 flex items-center justify-center rounded-xl 
                                     bg-rose-100 hover:bg-rose-500 hover:text-white 
                                     text-rose-600 transition-all shadow-sm"
                          >
                            <Trash2 size={16} />
                          </button> : <button
                            onClick={() => handleReactivate(concepto)}
                            title="Reactivar concepto"
                            className="w-10 h-10 flex items-center justify-center rounded-xl bg-green-100 hover:bg-green-500 hover:text-white text-green-600 transition-all shadow-sm"
                          >
                            <RotateCcw size={16} />
                          </button>}
                        </div>
                      </td>
                    </tr>
                  );})}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalRecords={conceptosFiltrados.length}
              pageSize={conceptosPerPage}
              onPageChange={setCurrentPage}
              onPageSizeChange={handlePageSizeChange}
            />
          </div>
        </div>
      )}

      {/* Modales */}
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
      <AsignarLotesModal
        isOpen={isAssignOpen}
        onClose={() => setIsAssignOpen(false)}
        concepto={conceptoSeleccionado}
      />
    </div>
  );
};

export default ConceptoPagos;
