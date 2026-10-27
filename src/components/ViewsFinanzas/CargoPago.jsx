import ListLoading from "../ListLoading";
import AsyncButton from "../AsyncButton";
import React, { useState, useEffect } from 'react';
import {
  getCargos,
  createCargo,
  updateCargo,
  deleteCargo,
  getConceptosPago,
  getLotes,
  getUsuarios,
  getFraccionamiento
} from '../../services/authServiceTemp';
import { Plus, Pencil, Trash2, Search, RotateCcw } from 'lucide-react';
import ConfirmDeleteModal from '../ViewsAdministracion/ConfirmDeleteModal';
import CargoFormModal from './CargoFormModal';
import Pagination from '../Paginacion';
import { fechaFinanciera } from '../../Utils/fechasFinanzas';

const CargoPago = () => {
  const [cargos, setCargos] = useState([]);
  const [conceptos, setConceptos] = useState([]);
  const [lotes, setLotes] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [fraccionamientos, setFraccionamientos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorAccion, setErrorAccion] = useState('');
  const [cargoSeleccionado, setCargoSeleccionado] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [currentPage, setCurrentPage] = useState(1);
  const [cargosPerPage, setCargosPerPage] = useState(
    () => Number(localStorage.getItem('cargos_perPage')) || 5
  );
  const [statusFilter, setStatusFilter] = useState('activos');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [cargosRes, conceptosRes, lotesRes, usuariosRes, fracRes] = await Promise.all([
        getCargos(),
        getConceptosPago(),
        getLotes(),
        getUsuarios(),
        getFraccionamiento(),
      ]);
      setCargos(cargosRes.data);
      setConceptos(conceptosRes.data.filter(c => !c.es_automatico_reporte));
      setLotes(lotesRes.data);
      setUsuarios(usuariosRes.data);
      setFraccionamientos(Array.isArray(fracRes.data) ? fracRes.data : [fracRes.data]);
    } catch (error) {
      console.error('Error cargando datos del tablero de cargos:', error);
    } finally {
      setLoading(false);
    }
  };

  const indexOfLast = currentPage * cargosPerPage;
  const indexOfFirst = indexOfLast - cargosPerPage;
  const isActivo = (cargo) => cargo.activo !== false && cargo.activo !== 0;
  const getConcepto = (cargo) => cargo.concepto_pago || conceptos.find(c => c.id === Number(cargo.id_concepto_pago));
  const cargosFiltrados = cargos.filter((cargo) => {
    const activo = isActivo(cargo);
    const matchesStatus = statusFilter === 'todos' || (statusFilter === 'activos' && activo) || (statusFilter === 'inactivos' && !activo) || cargo.estatus?.toLowerCase() === statusFilter;
    const concepto = getConcepto(cargo);
    const matchesSearch = !searchQuery || `${concepto?.nombre || ''} ${cargo.id_usuario || ''} ${cargo.id_lote || ''}`.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });
  const currentCargos = cargosFiltrados.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(cargosFiltrados.length / cargosPerPage);

  const handlePageSizeChange = (newSize) => {
    setCargosPerPage(newSize);
    setCurrentPage(1);
    localStorage.setItem('cargos_perPage', newSize);
  };

  const handleSave = async (formData) => {
    setErrorAccion('');
    const processedData = {
      ...formData,
      id_concepto_pago: formData.id_concepto_pago && formData.id_concepto_pago !== "0"
        ? Number(formData.id_concepto_pago)
        : null,
      id_lote: Number(formData.id_lote),
      id_usuario: Number(formData.id_usuario),
      id_fraccionamiento: Number(formData.id_fraccionamiento),
      monto: Number(formData.monto),
      monto_recargo: Number(formData.monto_recargo || 0),
    };
    try {
      if (modalMode === 'add') {
        await createCargo(processedData);
      } else {
        await updateCargo(cargoSeleccionado.id, processedData);
      }
      await fetchData();
      setIsFormOpen(false);
    } catch (error) {
      console.error('Error guardando cargo:', error.response?.data || error);
      setErrorAccion(error.response?.data?.message || 'No se pudo guardar el cargo.');
    }
  };

  const handleConfirmDelete = async () => {
    setErrorAccion('');
    if (cargoSeleccionado) {
      try {
        await deleteCargo(cargoSeleccionado.id);
        await fetchData();
      } catch (error) {
        console.error('Error eliminando cargo:', error);
        setErrorAccion(error.response?.data?.message || 'No se pudo eliminar el cargo.');
      }
    }
    setIsDeleteOpen(false);
  };

  const handleReactivate = async (cargo) => {
    setErrorAccion('');
    try {
      await updateCargo(cargo.id, { activo: true });
      await fetchData();
    } catch (error) {
      console.error('Error al reactivar cargo:', error);
      setErrorAccion(error.response?.data?.message || 'No se pudo reactivar el cargo.');
    }
  };

  const handleOpenAdd = () => { setModalMode('add'); setCargoSeleccionado(null); setIsFormOpen(true); };
  const handleOpenEdit = (c) => { setModalMode('edit'); setCargoSeleccionado(c); setIsFormOpen(true); };
  const handleOpenDelete = (c) => { setCargoSeleccionado(c); setIsDeleteOpen(true); };

  const getConceptoNombre = (id) => {
    if (!id) return 'Comisión por reporte';
    return conceptos.find(c => c.id === Number(id))?.nombre || '---';
  };

  const getUsuarioNombre = (id) => {
    if (!id) return '---';
    const u = usuarios.find(u => u.id === Number(id));
    return u ? `${u.nombre} ${u.apellido_paterno}` : '---';
  };

  const getLoteLabel = (lote) => {
    if (!lote) return '---';
    return `Lote ${lote.numero}${lote.letra ? `-${lote.letra}` : ''} ${lote.manzana ? `(Mza. ${lote.manzana})` : ''}`;
  };

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'pagado': return 'bg-green-100 text-green-800';
      case 'pendiente': return 'bg-red-100 text-red-800';
      case 'vencido': return 'bg-orange-100 text-orange-800';
      case 'cancelado': return 'bg-gray-100 text-gray-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen">
      <div aria-busy={loading} className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100 relative min-h-[260px]">
        {loading && <ListLoading overlay />}

        

        <div className="flex flex-col md:flex-row items-center gap-4 mb-6 md:mb-10">
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }} className="bg-gray-100 text-gray-600 py-2 md:py-3 px-4 md:px-6 rounded-2xl outline-none w-full md:w-48 font-medium cursor-pointer text-sm md:text-base">
            <option value="activos">Activos</option>
            <option value="inactivos">Inactivos</option>
            <option value="todos">Todos</option>
            <option value="pagado">Pagado</option>
            <option value="pendiente">Por pagar</option>
            <option value="vencido">Vencido</option>
          </select>

          <div className="relative flex-grow w-full md:w-auto">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full bg-gray-100 py-2 md:py-3 pl-10 pr-4 md:pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400 text-sm md:text-base"
              placeholder="Buscar por usuario o concepto..."
            />
            <Search className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          </div>

          <button
            onClick={handleOpenAdd}
            className="flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-6 py-2 md:py-3 rounded-full font-semibold transition-all shadow-lg text-sm md:text-base w-full md:w-auto"
          >
            <span className="whitespace-nowrap">Agregar cargo</span> <Plus size={18} />
          </button>
        </div>

        {errorAccion && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-4 text-red-700">{errorAccion}</p>}
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full border-separate border-spacing-y-4 text-center min-w-[1500px]">
            <thead>
              <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
                <th className="py-3 px-4 bg-gray-50 rounded-xl whitespace-nowrap">Concepto</th>
                <th className="py-3 px-4 bg-gray-50 rounded-xl whitespace-nowrap">Lote</th>
                <th className="py-3 px-4 bg-gray-50 rounded-xl whitespace-nowrap">Usuario</th>
                <th className="py-3 px-4 bg-gray-50 rounded-xl whitespace-nowrap">Monto</th>
                <th className="py-3 px-4 bg-gray-50 rounded-xl whitespace-nowrap">Recargo</th>
                <th className="py-3 px-4 bg-gray-50 rounded-xl whitespace-nowrap">Total a pagar</th>
                <th className="py-3 px-4 bg-gray-50 rounded-xl whitespace-nowrap">Frecuencia / Día</th>
                <th className="py-3 px-4 bg-gray-50 rounded-xl whitespace-nowrap">Fecha emisión</th>
                <th className="py-3 px-4 bg-gray-50 rounded-xl whitespace-nowrap">Vencimiento</th>
                <th className="py-3 px-4 bg-gray-50 rounded-xl whitespace-nowrap">Origen</th>
                <th className="py-3 px-4 bg-gray-50 rounded-xl whitespace-nowrap">Status</th>
                <th className="py-3 px-4 bg-gray-50 rounded-xl whitespace-nowrap">Opciones</th>
              </tr>
            </thead>
            <tbody>
              {currentCargos.map((cargo, idx) => (
                <tr key={cargo.id || idx} className="bg-gray-50 transition-colors">
                  <td className="py-5 px-4 font-semibold text-gray-700 whitespace-nowrap">
                    {getConcepto(cargo)?.nombre || getConceptoNombre(cargo.id_concepto_pago)}
                  </td>
                  <td className="py-5 px-4 font-medium text-gray-600 whitespace-nowrap">
                    {getLoteLabel(cargo.lote)}
                  </td>
                  <td className="py-5 px-4 font-medium text-gray-600 whitespace-nowrap">
                    {getUsuarioNombre(cargo.id_usuario)}
                  </td>
                  <td className="py-5 px-4 font-semibold text-gray-700 whitespace-nowrap">
                    ${Number(cargo.monto).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-5 px-4 font-medium text-gray-600 whitespace-nowrap">
                    ${Number(cargo.monto_recargo).toFixed(2)}
                  </td>
                  <td className="py-5 px-4 font-semibold text-gray-700 whitespace-nowrap">
                    ${Number(cargo.total_a_pagar ?? cargo.pago_total ?? 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-5 px-4 font-medium text-gray-600 whitespace-nowrap">
                    {getConcepto(cargo)?.periodicidad || '---'} / Día {getConcepto(cargo)?.dia_cobro || 1}
                  </td>
                  <td className="py-5 px-4 font-medium text-gray-600 whitespace-nowrap">
                    {fechaFinanciera(cargo.fecha_emision)}
                  </td>
                  <td className="py-5 px-4 font-medium text-gray-600 whitespace-nowrap">
                    {fechaFinanciera(cargo.fecha_vencimiento, true)}
                  </td>
                  <td className="py-5 px-4 whitespace-nowrap text-xs">
                    <span className={`px-3 py-1 rounded-full font-bold uppercase ${cargo.origen === 'reporte' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                      {cargo.origen || 'periodico'}
                    </span>
                  </td>
                  <td className="py-5 px-4 whitespace-nowrap">
                    <span className={`px-4 py-1 rounded-full text-sm font-medium inline-block ${getStatusBadge(cargo.estatus)}`}>
                      {cargo.estatus === 'pendiente' ? 'Por pagar' : cargo.estatus}
                    </span>
                      <span className={`ml-2 px-3 py-1 rounded-full text-xs font-bold ${isActivo(cargo) ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
                        {isActivo(cargo) ? 'Activo' : 'Inactivo'}
                      </span>
                  </td>
                  <td className="py-5 px-4 rounded-r-2xl whitespace-nowrap">
                    <div className="flex justify-center gap-3">
                      {cargo.origen === 'reporte' ? <span className="self-center text-xs font-semibold text-purple-700">Comisión del reporte</span> : <>
                      <button onClick={() => handleOpenEdit(cargo)} className="w-10 h-10 flex items-center justify-center rounded-xl bg-emerald-100 hover:bg-emerald-500 hover:text-white text-emerald-600 transition-all shadow-sm">
                        <Pencil size={16} />
                      </button>
                      {isActivo(cargo) ? <button onClick={() => handleOpenDelete(cargo)} className="w-10 h-10 flex items-center justify-center rounded-xl bg-rose-100 hover:bg-rose-500 hover:text-white text-rose-600 transition-all shadow-sm">
                        <Trash2 size={16} />
                      </button> : <AsyncButton loadingLabel="Guardando..." onClick={() => handleReactivate(cargo)} title="Reactivar cargo" className="w-10 h-10 flex items-center justify-center rounded-xl bg-green-100 hover:bg-green-500 hover:text-white text-green-600 transition-all shadow-sm">
                        <RotateCcw size={16} />
                      </AsyncButton>}
                      </>}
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
          totalRecords={cargosFiltrados.length}
          pageSize={cargosPerPage}
          onPageChange={setCurrentPage}
          onPageSizeChange={handlePageSizeChange}
        />
      </div>

      <CargoFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        mode={modalMode}
        initialData={cargoSeleccionado}
        onSave={handleSave}
        error={errorAccion}
        conceptos={conceptos}
        lotes={lotes}
        usuarios={usuarios}
        fraccionamientos={fraccionamientos}
      />

      <ConfirmDeleteModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        userName={`el cargo #${cargoSeleccionado?.id}`}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default CargoPago;
