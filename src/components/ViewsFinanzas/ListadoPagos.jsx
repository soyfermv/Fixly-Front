import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom'; // 👈
import { PAGOS_DATA, USUARIOS_DATA, STATUS_DATA } from '../../data/mockData';
import { X, Download, Plus, Eye, Pencil, Trash2, Search, Mail } from 'lucide-react';
import PagoFormulario from './Pago_Descargaticket';
import PagoFormModal from './PagoFormModal';
import ConfirmDeleteModal from '../ViewsAdministracion/ConfirmDeleteModal';
import Pagination from '../Paginacion';
import CargoPago from './CargoPago';
import ConceptoPagos from './Concepto_pago';

const TABS = [
  { key: 'pagos',     label: 'Pagos' },
  { key: 'cargos',    label: 'Cargo pago' },
  { key: 'conceptos', label: 'Conceptos' },
];

const ListadoPagos = () => {
  const [searchParams, setSearchParams] = useSearchParams(); // 👈
  const activeTab = searchParams.get('tab') || 'pagos';      // 👈

  const [pagos, setPagos] = useState(PAGOS_DATA);
  const [showModal, setShowModal] = useState(false);
  const [pagoSeleccionado, setPagoSeleccionado] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagosPerPage, setPagosPerPage] = useState(() => Number(localStorage.getItem('pagos_perPage')) || 5);

  const indexOfLast  = currentPage * pagosPerPage;
  const indexOfFirst = indexOfLast - pagosPerPage;
  const currentPagos = pagos.slice(indexOfFirst, indexOfLast);
  const totalPages   = Math.ceil(pagos.length / pagosPerPage);

  const handlePageSizeChange = (newSize) => {
    setPagosPerPage(newSize);
    setCurrentPage(1);
    localStorage.setItem('pagos_perPage', newSize);
  };

  const handleSave = (formData) => {
    const processedData = { ...formData, statusId: Number(formData.statusId) };
    if (modalMode === 'add') {
      const nuevoId = pagos.length > 0 ? Math.max(...pagos.map(p => p.id)) + 1 : 1;
      const fechaActual = new Date().toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
      setPagos(prev => [{ id: nuevoId, fecha: fechaActual, ...processedData }, ...prev]);
    } else {
      setPagos(prev => prev.map(p => p.id === pagoSeleccionado.id ? { ...p, ...processedData } : p));
    }
    setIsFormOpen(false);
  };

  const handleConfirmDelete = () => {
    setPagos(prev => prev.filter(p => p.id !== pagoSeleccionado.id));
    setIsDeleteOpen(false);
  };

  const verDetalles      = (pago) => { setPagoSeleccionado(pago); setShowModal(true); };
  const handleOpenAdd    = ()     => { setModalMode('add');  setPagoSeleccionado(null); setIsFormOpen(true); };
  const handleOpenEdit   = (pago) => { setModalMode('edit'); setPagoSeleccionado(pago); setIsFormOpen(true); };
  const handleOpenDelete = (pago) => { setPagoSeleccionado(pago); setIsDeleteOpen(true); };

  const getUsuarioNombre = (pago) => {
    if (pago.usuario) return pago.usuario;
    const user = USUARIOS_DATA.find(u => u.id === pago.usuarioId);
    return user ? user.nombre : '---';
  };

  const getPagoBadge = (statusId) => {
    const status = STATUS_DATA.find(s => s.id === Number(statusId));
    if (!status) return 'bg-gray-100 text-gray-700';
    switch (status.pago) {
      case 'Pagado':         return 'bg-blue-100 text-blue-800';
      case 'Por pagar':      return 'bg-red-100 text-red-800';
      case 'Siguiente pago': return 'bg-yellow-100 text-yellow-800';
      default:               return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="w-full bg-gray-100 min-h-screen">

      {/* ── Tabs ── */}
      <div className="px-4 md:px-6 pt-4 md:pt-6">
        <div className="flex gap-2 bg-white rounded-2xl p-1.5 shadow-sm border border-gray-100 w-fit">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setSearchParams({ tab: tab.key })} // 👈
              className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                activeTab === tab.key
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
      {activeTab === 'cargos'    && <CargoPago />}
      {activeTab === 'conceptos' && <ConceptoPagos />}

      {/* ── Vista principal Pagos ── */}
      {activeTab === 'pagos' && (
        <div className="p-4 md:p-6">
          <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100">
            <div className="flex flex-col md:flex-row items-center gap-4 mb-6 md:mb-10">
              <select className="bg-gray-100 text-gray-600 py-2 md:py-3 px-4 md:px-6 rounded-2xl outline-none w-full md:w-48 font-medium cursor-pointer text-sm md:text-base">
                <option>Todos</option>
                <option>Pagado</option>
                <option>Por pagar</option>
                <option>Siguiente pago</option>
              </select>

              <div className="relative flex-grow w-full md:w-auto">
                <input
                  type="text"
                  className="w-full bg-gray-100 py-2 md:py-3 pl-10 pr-4 md:pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400 text-sm md:text-base"
                  placeholder="Buscar por usuario o fraccionamiento..."
                />
                <Search className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              </div>

              <button className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-colors text-sm md:text-base w-full md:w-auto">
                Filtrar
              </button>

              <div className="flex gap-2 w-full md:w-auto">
                <button className="flex flex-1 items-center justify-center gap-2 bg-white border border-gray-200 text-gray-600 px-6 py-2 md:py-3 rounded-full font-semibold transition-all shadow-sm hover:bg-gray-50 text-sm md:text-base">
                  Descargar <Download size={18} />
                </button>
                <button
                  onClick={handleOpenAdd}
                  className="flex flex-1 items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-6 py-2 md:py-3 rounded-full font-semibold transition-all shadow-lg text-sm md:text-base"
                >
                  <span className="whitespace-nowrap">Agregar pago</span> <Plus size={18} />
                </button>
              </div>
            </div>

            <div className="overflow-x-auto scrollbar-hide">
              <table className="w-full border-separate border-spacing-y-4 text-center min-w-[1100px]">
                <thead>
                  <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
                    <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Usuario</th>
                    <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Correo electrónico</th>
                    <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Fraccionamiento</th>
                    <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Lote</th>
                    <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Concepto</th>
                    <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Monto</th>
                    <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Fecha</th>
                    <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Método</th>
                    <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Status Pago</th>
                    <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Opciones</th>
                  </tr>
                </thead>
                <tbody>
                  {currentPagos.map((pago) => (
                    <tr key={pago.id} className="bg-gray-50 transition-colors">
                      <td className="py-5 px-6 font-semibold text-gray-700 whitespace-nowrap rounded-l-2xl">
                        {getUsuarioNombre(pago)}
                      </td>
                      <td className="py-5 px-6 font-medium text-gray-600 whitespace-nowrap">
                        <div className="flex items-center justify-center gap-2">
                          <Mail size={14} className="text-gray-400" />
                          {pago.email}
                        </div>
                      </td>
                      <td className="py-5 px-6 font-medium text-gray-600 whitespace-nowrap">{pago.fraccionamiento || '---'}</td>
                      <td className="py-5 px-6 font-medium text-gray-600 whitespace-nowrap">{pago.lote || '---'}</td>
                      <td className="py-5 px-6 font-medium text-gray-600 whitespace-nowrap">{pago.concepto || '---'}</td>
                      <td className="py-5 px-6 font-semibold text-gray-700 whitespace-nowrap">${pago.monto}</td>
                      <td className="py-5 px-6 font-medium text-gray-600 whitespace-nowrap">{pago.fecha}</td>
                      <td className="py-5 px-6 font-medium text-gray-600 whitespace-nowrap">{pago.metodo || '---'}</td>
                      <td className="py-5 px-6 whitespace-nowrap">
                        <span className={`px-4 py-1 rounded-full text-sm font-medium inline-block ${getPagoBadge(pago.statusId)}`}>
                          {STATUS_DATA.find(s => s.id === Number(pago.statusId))?.pago || '---'}
                        </span>
                      </td>
                      <td className="py-5 px-6 rounded-r-2xl whitespace-nowrap">
                        <div className="flex justify-center gap-3">
                          <button onClick={() => verDetalles(pago)} className="w-10 h-10 flex items-center justify-center rounded-xl bg-blue-100 hover:bg-blue-500 hover:text-white text-blue-600 transition-all shadow-sm"><Eye size={16} /></button>
                          <button onClick={() => handleOpenEdit(pago)} className="w-10 h-10 flex items-center justify-center rounded-xl bg-emerald-100 hover:bg-emerald-500 hover:text-white text-emerald-600 transition-all shadow-sm"><Pencil size={16} /></button>
                          <button onClick={() => handleOpenDelete(pago)} className="w-10 h-10 flex items-center justify-center rounded-xl bg-rose-100 hover:bg-rose-500 hover:text-white text-rose-600 transition-all shadow-sm"><Trash2 size={16} /></button>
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
              totalRecords={pagos.length}
              pageSize={pagosPerPage}
              onPageChange={setCurrentPage}
              onPageSizeChange={handlePageSizeChange}
            />
          </div>
        </div>
      )}

      {/* ── Modal detalle pago ── */}
      {showModal && pagoSeleccionado && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] p-8 relative w-[90%] md:w-[600px] shadow-2xl">
            <button className="absolute top-6 right-6 p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition text-gray-500" onClick={() => setShowModal(false)}>
              <X size={20} />
            </button>
            <PagoFormulario pago={pagoSeleccionado} />
          </div>
        </div>
      )}

      <PagoFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        mode={modalMode}
        initialData={pagoSeleccionado}
        onSave={handleSave}
      />
      <ConfirmDeleteModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        userName={`el pago #${pagoSeleccionado?.id}`}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default ListadoPagos;