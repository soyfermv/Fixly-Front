import React, { useState } from 'react';
import { PAGOS_DATA, USUARIOS_DATA, STATUS_DATA } from '../../data/mockData';
import { X, Download, Plus, Eye, Pencil, Trash2 } from 'lucide-react';
import PagoFormulario from './Pago_Descargaticket';
import PagoFormModal from './PagoFormModal';
import ConfirmDeleteModal from '../ViewsAdministracion/ConfirmDeleteModal';
import Pagination from '../Paginacion';

const ListadoPagos = () => {
  const [pagos] = useState(PAGOS_DATA);
  const [showModal, setShowModal] = useState(false);
  const [pagoSeleccionado, setPagoSeleccionado] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagosPerPage, setPagosPerPage] = useState(() => Number(localStorage.getItem('pagos_perPage')) || 5);

  const indexOfLast = currentPage * pagosPerPage;
  const indexOfFirst = indexOfLast - pagosPerPage;
  const currentPagos = pagos.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(pagos.length / pagosPerPage);

  const handlePageSizeChange = (newSize) => { setPagosPerPage(newSize); setCurrentPage(1); localStorage.setItem('pagos_perPage', newSize); };
  const verDetalles = (pago) => { setPagoSeleccionado(pago); setShowModal(true); };
  const handleOpenAdd = () => { setModalMode('add'); setPagoSeleccionado(null); setIsFormOpen(true); };
  const handleOpenEdit = (pago) => { setModalMode('edit'); setPagoSeleccionado(pago); setIsFormOpen(true); };
  const handleOpenDelete = (pago) => { setPagoSeleccionado(pago); setIsDeleteOpen(true); };

  const getUsuarioNombre = (usuarioId) => { const user = USUARIOS_DATA.find(u => u.id === usuarioId); return user ? user.nombre : '---'; };
  const getPagoBadge = (statusId) => {
    const status = STATUS_DATA.find(s => s.id === statusId);
    if (!status) return '';
    switch (status.pago) {
      case 'Pagado': return 'bg-blue-100 text-blue-800';
      case 'Por pagar': return 'bg-red-100 text-red-800';
      case 'Siguiente pago': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen font-sans">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-gray-800 tracking-tight uppercase">Pagos</h2>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 bg-white border border-gray-200 text-gray-600 px-6 py-3 rounded-full font-semibold transition-all shadow-sm hover:bg-gray-50">Descargar <Download size={18} /></button>
          <button onClick={handleOpenAdd} className="flex items-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-6 py-3 rounded-full font-semibold transition-all shadow-lg">Agregar pago <Plus size={18} /></button>
        </div>
      </div>
      <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100 overflow-x-auto">
        <table className="w-full border-separate border-spacing-y-4 text-center min-w-[1100px]">
          <thead>
            <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
              <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Usuario</th>
              <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Fraccionamiento</th>
              <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Monto</th>
              <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Fecha</th>
              <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Método</th>
              <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Status Pago</th>
              <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Opciones</th>
            </tr>
          </thead>
          <tbody>
            {currentPagos.map((pago) => (
              <tr key={pago.id} className="bg-gray-50">
                <td className="py-5 px-6 font-semibold text-gray-700 whitespace-nowrap rounded-l-2xl">{getUsuarioNombre(pago.usuarioId)}</td>
                <td className="py-5 px-6 font-medium text-gray-600 whitespace-nowrap">{pago.fraccionamiento || '---'}</td>
                <td className="py-5 px-6 font-semibold text-gray-700 whitespace-nowrap">${pago.monto}</td>
                <td className="py-5 px-6 font-medium text-gray-600 whitespace-nowrap">{pago.fecha}</td>
                <td className="py-5 px-6 font-medium text-gray-600 whitespace-nowrap">{pago.metodo || '---'}</td>
                <td className="py-5 px-6 whitespace-nowrap">
                  <span className={`px-4 py-1 rounded-full text-sm font-medium inline-block ${getPagoBadge(pago.statusId)}`}>{STATUS_DATA.find(s => s.id === pago.statusId)?.pago || '---'}</span>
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
        <Pagination currentPage={currentPage} totalPages={totalPages} totalRecords={pagos.length} pageSize={pagosPerPage} onPageChange={setCurrentPage} onPageSizeChange={handlePageSizeChange} />
      </div>
      {showModal && pagoSeleccionado && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] p-8 relative w-[90%] md:w-[600px] shadow-2xl">
            <button className="absolute top-6 right-6 p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition text-gray-500" onClick={() => setShowModal(false)}><X size={20} /></button>
            <PagoFormulario pago={pagoSeleccionado} />
          </div>
        </div>
      )}
      <PagoFormModal isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} mode={modalMode} initialData={pagoSeleccionado} onSave={() => setIsFormOpen(false)} />
      <ConfirmDeleteModal isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)} userName={`el pago #${pagoSeleccionado?.id}`} onConfirm={() => setIsDeleteOpen(false)} />
    </div>
  );
};

export default ListadoPagos;