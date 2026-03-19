import React, { useState } from 'react';
import { CARGOS_DATA, CONCEPTOS_DATA, LOTES_DATA, USUARIOS_DATA, STATUS_DATA, FRACCIONAMIENTOS_DATA } from '../../data/mockData';
import { Plus, Eye, Pencil, Trash2, Search } from 'lucide-react';
import ConfirmDeleteModal from '../ViewsAdministracion/ConfirmDeleteModal';
import CargoFormModal from './CargoFormModal';
import Pagination from '../Paginacion';

const CargoPago = () => {
  // 1. CORRECCIÓN: Se agregó setCargos a la desestructuración
  const [cargos, setCargos] = useState(CARGOS_DATA);
  const [cargoSeleccionado, setCargoSeleccionado] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [currentPage, setCurrentPage] = useState(1);
  const [cargosPerPage, setCargosPerPage] = useState(
    () => Number(localStorage.getItem('cargos_perPage')) || 5
  );

  const indexOfLast  = currentPage * cargosPerPage;
  const indexOfFirst = indexOfLast - cargosPerPage;
  const currentCargos = cargos.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(cargos.length / cargosPerPage);

  const handlePageSizeChange = (newSize) => {
    setCargosPerPage(newSize);
    setCurrentPage(1);
    localStorage.setItem('cargos_perPage', newSize);
  };

  const handleSave = (formData) => {
    const processedData = {
      ...formData,
      id_conceptoPago: Number(formData.id_conceptoPago),
      id_lote: Number(formData.id_lote),
      id_usuario: Number(formData.id_usuario),
      id_status: Number(formData.id_status),
      id_fraccionamiento: Number(formData.id_fraccionamiento),
      monto: Number(formData.monto),
      monto_recargo: Number(formData.monto_recargo)
    };

    if (modalMode === 'add') {
      // 2. CORRECCIÓN: Forzamos a que el ID sea siempre un número válido para evitar el error del NaN
      const nuevoId = cargos.length > 0 
        ? Math.max(...cargos.map(c => Number(c.id) || 0)) + 1 
        : 1;

      const fechaHoy = new Date().toISOString().split('T')[0];
      
      setCargos(prev => [{ 
        id: nuevoId, 
        fecha_emision: formData.fecha_emision || fechaHoy,
        fecha_vencimiento: formData.fecha_vencimiento || fechaHoy,
        ...processedData 
      }, ...prev]);
    } else {
      setCargos(prev => prev.map(c => c.id === cargoSeleccionado.id ? { ...c, ...processedData } : c));
    }
    setIsFormOpen(false);
  };

  // 3. CORRECCIÓN: Agregamos el encadenamiento opcional (?.) para evitar errores si el objeto es nulo
  const handleConfirmDelete = () => {
    if (cargoSeleccionado) {
        setCargos(prev => prev.filter(c => c.id !== cargoSeleccionado.id));
    }
    setIsDeleteOpen(false);
  };

  const handleOpenAdd    = () => { setModalMode('add');  setCargoSeleccionado(null);  setIsFormOpen(true); };
  const handleOpenEdit   = (c) => { setModalMode('edit'); setCargoSeleccionado(c);    setIsFormOpen(true); };
  const handleOpenDelete = (c) => { setCargoSeleccionado(c); setIsDeleteOpen(true); };

  // JOINs simulados - CORRECCIÓN: ?.lote en lugar de ?.nombre para Lotes
  const getConcepto = (id) => CONCEPTOS_DATA.find(c => c.id === Number(id))?.nombre || '---';
  const getLote     = (id) => LOTES_DATA.find(l => l.id === Number(id))?.lote || '---';
  const getUsuario  = (id) => { 
    const u = USUARIOS_DATA.find(u => u.id === Number(id)); 
    return u ? `${u.nombre} ${u.apellido_paterno || ''}` : '---'; 
  };
  const getStatus   = (id) => STATUS_DATA.find(s => s.id === Number(id))?.nombre || '---';
  const getFracc    = (id) => FRACCIONAMIENTOS_DATA.find(f => f.id === Number(id))?.nombre || '---';

  const getStatusBadge = (id) => {
    const s = STATUS_DATA.find(s => s.id === Number(id));
    if (!s) return 'bg-gray-100 text-gray-600';
    switch (s.nombre) {
      case 'Pagado':    return 'bg-blue-100 text-blue-800';
      case 'Por pagar': return 'bg-red-100 text-red-800';
      case 'Vencido':   return 'bg-orange-100 text-orange-800';
      default:          return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen">
      <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100">

        <div className="flex flex-col md:flex-row items-center gap-4 mb-6 md:mb-10">
          <select className="bg-gray-100 text-gray-600 py-2 md:py-3 px-4 md:px-6 rounded-2xl outline-none w-full md:w-48 font-medium cursor-pointer text-sm md:text-base">
            <option value="">Todos</option>
            <option value="1">Pagado</option>
            <option value="2">Por pagar</option>
            <option value="3">Vencido</option>
          </select>

          <div className="relative flex-grow w-full md:w-auto">
            <input
              type="text"
              className="w-full bg-gray-100 py-2 md:py-3 pl-10 pr-4 md:pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400 text-sm md:text-base"
              placeholder="Buscar por usuario o concepto..."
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
            <span className="whitespace-nowrap">Agregar cargo</span> <Plus size={18} />
          </button>
        </div>

        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full border-separate border-spacing-y-4 text-center min-w-[1400px]">
            <thead>
              <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
                <th className="py-3 px-4 bg-gray-50 rounded-xl whitespace-nowrap">Concepto</th>
                <th className="py-3 px-4 bg-gray-50 rounded-xl whitespace-nowrap">Lote</th>
                <th className="py-3 px-4 bg-gray-50 rounded-xl whitespace-nowrap">Usuario</th>
                <th className="py-3 px-4 bg-gray-50 rounded-xl whitespace-nowrap">Monto</th>
                <th className="py-3 px-4 bg-gray-50 rounded-xl whitespace-nowrap">Recargo</th>
                <th className="py-3 px-4 bg-gray-50 rounded-xl whitespace-nowrap">Fecha emisión</th>
                <th className="py-3 px-4 bg-gray-50 rounded-xl whitespace-nowrap">Fecha vencimiento</th>
                <th className="py-3 px-4 bg-gray-50 rounded-xl whitespace-nowrap">Fraccionamiento</th>
                <th className="py-3 px-4 bg-gray-50 rounded-xl whitespace-nowrap">Status</th>
                <th className="py-3 px-4 bg-gray-50 rounded-xl whitespace-nowrap">Opciones</th>
              </tr>
            </thead>
            <tbody>
              {currentCargos.map((cargo) => (
                <tr key={cargo.id} className="bg-gray-50 transition-colors">
                  <td className="py-5 px-4 font-semibold text-gray-700 whitespace-nowrap">
                    {getConcepto(cargo.id_conceptoPago)}
                  </td>
                  <td className="py-5 px-4 font-medium text-gray-600 whitespace-nowrap">
                    {getLote(cargo.id_lote)}
                  </td>
                  <td className="py-5 px-4 font-medium text-gray-600 whitespace-nowrap">
                    {getUsuario(cargo.id_usuario)}
                  </td>
                  <td className="py-5 px-4 font-semibold text-gray-700 whitespace-nowrap">
                    ${Number(cargo.monto).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-5 px-4 font-medium text-gray-600 whitespace-nowrap">
                    ${Number(cargo.monto_recargo).toFixed(2)}
                  </td>
                  <td className="py-5 px-4 font-medium text-gray-600 whitespace-nowrap">
                    {cargo.fecha_emision}
                  </td>
                  <td className="py-5 px-4 font-medium text-gray-600 whitespace-nowrap">
                    {cargo.fecha_vencimiento}
                  </td>
                  <td className="py-5 px-4 font-medium text-gray-600 whitespace-nowrap">
                    {getFracc(cargo.id_fraccionamiento)}
                  </td>
                  <td className="py-5 px-4 whitespace-nowrap">
                    <span className={`px-4 py-1 rounded-full text-sm font-medium inline-block ${getStatusBadge(cargo.id_status)}`}>
                      {getStatus(cargo.id_status)}
                    </span>
                  </td>
                  <td className="py-5 px-4 rounded-r-2xl whitespace-nowrap">
                    <div className="flex justify-center gap-3">
                      <button onClick={() => handleOpenEdit(cargo)} className="w-10 h-10 flex items-center justify-center rounded-xl bg-emerald-100 hover:bg-emerald-500 hover:text-white text-emerald-600 transition-all shadow-sm"><Pencil size={16} /></button>
                      <button onClick={() => handleOpenDelete(cargo)} className="w-10 h-10 flex items-center justify-center rounded-xl bg-rose-100 hover:bg-rose-500 hover:text-white text-rose-600 transition-all shadow-sm"><Trash2 size={16} /></button>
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
          totalRecords={cargos.length}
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