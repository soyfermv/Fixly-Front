import ListLoading from "../ListLoading";
import AsyncButton from "../AsyncButton";
import React, { useState, useEffect } from 'react';
import { Download, Plus, Pencil, Trash2, Search } from 'lucide-react';
import PagoFormModal from './PagoFormModal';
import ConfirmDeleteModal from '../ViewsAdministracion/ConfirmDeleteModal';
import Pagination from '../Paginacion';
import { getPagos, createPago, updatePago, deletePago } from '../../services/authServiceTemp';
import { generarPDFPagos } from '../../Utils/generarPDF';
import { fechaFinanciera } from '../../Utils/fechasFinanzas';

const ListadoPagos = () => {

  const [pagos, setPagos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorAccion, setErrorAccion] = useState('');
  const [pagoSeleccionado, setPagoSeleccionado] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagosPerPage, setPagosPerPage] = useState(() => Number(localStorage.getItem('pagos_perPage')) || 5);

  useEffect(() => { fetchPagos(); }, []);

  const fetchPagos = async () => {
    setLoading(true);
    try {
      const res = await getPagos();
      setPagos(res.data);
    } catch (error) {
      console.error('Error al cargar pagos:', error);
    } finally {
      setLoading(false);
    }
  };

  const indexOfLast = currentPage * pagosPerPage;
  const indexOfFirst = indexOfLast - pagosPerPage;
  const currentPagos = pagos.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(pagos.length / pagosPerPage);

  const handlePageSizeChange = (newSize) => {
    setPagosPerPage(newSize);
    setCurrentPage(1);
    localStorage.setItem('pagos_perPage', newSize);
  };

  const handleSave = async (formData) => {
    try {
      const monto = Number(formData.monto);
      if (modalMode === 'edit' && pagoSeleccionado?.estatus?.toLowerCase() === 'pagado') {
        throw new Error('No se puede editar el monto de un pago confirmado.');
      }
      if (modalMode === 'add') {
        await createPago({
          id_cargo: formData.id_cargo,
          monto,
          metodo_pago: formData.metodo_pago,
          referencia: formData.referencia
        });
      } else {
        await updatePago(pagoSeleccionado.id, { ...formData, monto });
      }
      await fetchPagos();
      setIsFormOpen(false);
    } catch (error) {
      console.error('Error al procesar pago:', error);
      throw error;
    }
  };

  const handleConfirmDelete = async () => {
    setErrorAccion('');
    try {
      await deletePago(pagoSeleccionado.id);
      await fetchPagos();
      setIsDeleteOpen(false);
    } catch (error) {
      console.error('Error al eliminar pago:', error);
      setErrorAccion(error.response?.data?.message || 'No se pudo anular el pago.');
      setIsDeleteOpen(false);
    }
  };

  const handleOpenAdd = () => { setModalMode('add'); setPagoSeleccionado(null); setIsFormOpen(true); };
  const handleOpenEdit = (p) => { setModalMode('edit'); setPagoSeleccionado(p); setIsFormOpen(true); };
  const handleOpenDelete = (p) => { setPagoSeleccionado(p); setIsDeleteOpen(true); };

  const getPagoBadge = (estatus) => {
    switch (estatus?.toLowerCase()) {
      case 'pagado':    return 'bg-blue-100 text-blue-800';
      case 'pendiente': return 'bg-red-100 text-red-800';
      case 'vencido':   return 'bg-yellow-100 text-yellow-800';
      default:          return 'bg-gray-100 text-gray-700';
    }
  };

  const getConcepto = (pago) => pago.cargo?.concepto_pago?.nombre ?? 'Comisión por reporte';

const handleDownloadPDF = () => generarPDFPagos(pagos, getConcepto);
  

  return (
    <div className="w-full bg-gray-100 min-h-screen">
      <div className="p-4 md:p-6">
        <div aria-busy={loading} className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100 relative min-h-[260px]">
        {loading && <ListLoading overlay />}

          <div className="flex flex-col md:flex-row items-center gap-4 mb-6 md:mb-10">
            <select className="bg-gray-100 text-gray-600 py-2 md:py-3 px-4 md:px-6 rounded-2xl outline-none w-full md:w-48 font-medium cursor-pointer text-sm md:text-base">
              <option value="">Todos</option>
              <option value="pagado">Pagado</option>
              <option value="pendiente">Por pagar</option>
              <option value="vencido">Vencido</option>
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
              <AsyncButton loadingLabel="Generando..."
                onClick={handleDownloadPDF}
                className="flex flex-1 items-center justify-center gap-2 bg-white border border-gray-200 text-gray-600 px-6 py-2 md:py-3 rounded-full font-semibold transition-all shadow-sm hover:bg-gray-50 text-sm md:text-base"
              >
                Descargar <Download size={18} />
              </AsyncButton>
              <button
                onClick={handleOpenAdd}
                className="flex flex-1 items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-6 py-2 md:py-3 rounded-full font-semibold transition-all shadow-lg text-sm md:text-base"
              >
                <span className="whitespace-nowrap">Agregar pago</span> <Plus size={18} />
              </button>
            </div>
          </div>

          {errorAccion && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-4 text-red-700">{errorAccion}</p>}
          <div className="overflow-x-auto scrollbar-hide">
            <table className="w-full border-separate border-spacing-y-4 text-center min-w-[1100px]">
              <thead>
                <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
                  <th className="py-3 px-6 bg-gray-50 rounded-xl">Usuario</th>
                  <th className="py-3 px-6 bg-gray-50 rounded-xl">Correo electrónico</th>
                  <th className="py-3 px-6 bg-gray-50 rounded-xl">Lote</th>
                  <th className="py-3 px-6 bg-gray-50 rounded-xl">Concepto</th>
                  <th className="py-3 px-6 bg-gray-50 rounded-xl">Monto</th>
                  <th className="py-3 px-6 bg-gray-50 rounded-xl">Fecha</th>
                  <th className="py-3 px-6 bg-gray-50 rounded-xl">Método</th>
                  <th className="py-3 px-6 bg-gray-50 rounded-xl">Status</th>
                  <th className="py-3 px-6 bg-gray-50 rounded-xl">Opciones</th>
                </tr>
              </thead>
              <tbody>
                {currentPagos.map((pago) => (
                  <tr key={pago.id} className="bg-gray-50">
                    <td className="py-5 px-6 font-semibold text-gray-700 whitespace-nowrap">
                      {pago.usuario?.nombre} {pago.usuario?.apellido_paterno}
                    </td>
                    <td className="py-5 px-6 font-medium text-gray-600 whitespace-nowrap">
                      {pago.usuario?.email}
                    </td>
                    <td className="py-5 px-6 font-medium text-gray-600 whitespace-nowrap">
                      {pago.cargo?.lote?.numero ?? '---'}
                    </td>
                    <td className="py-5 px-6 font-medium text-gray-600 whitespace-nowrap">
                      {getConcepto(pago)}
                    </td>
                    <td className="py-5 px-6 font-semibold text-gray-700 whitespace-nowrap">
                      ${Number(pago.monto).toFixed(2)}
                    </td>
                    <td className="py-5 px-6 font-medium text-gray-600 whitespace-nowrap">
                      {fechaFinanciera(pago.fecha_pago)}
                    </td>
                    <td className="py-5 px-6 font-medium text-gray-600 whitespace-nowrap">
                      {pago.metodo_pago}
                    </td>
                    <td className="py-5 px-6 whitespace-nowrap">
                      <span className={`px-4 py-1 rounded-full text-sm font-medium inline-block ${getPagoBadge(pago.estatus)}`}>
                        {pago.estatus}
                      </span>
                    </td>
                    <td className="py-5 px-6 whitespace-nowrap">
                      <div className="flex justify-center gap-3">
                        <button
                          onClick={() => handleOpenEdit(pago)}
                          disabled={pago.metodo_pago?.toLowerCase() === 'stripe'}
                          title={pago.metodo_pago?.toLowerCase() === 'stripe' ? 'Pago de Stripe protegido' : 'Editar pago'}
                          className="w-10 h-10 flex items-center justify-center rounded-xl bg-emerald-100 hover:bg-emerald-500 hover:text-white text-emerald-600 transition-all shadow-sm"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => handleOpenDelete(pago)}
                          disabled={pago.metodo_pago?.toLowerCase() === 'stripe'}
                          title={pago.metodo_pago?.toLowerCase() === 'stripe' ? 'Requiere reembolso y conciliación' : 'Anular pago manual'}
                          className="w-10 h-10 flex items-center justify-center rounded-xl bg-rose-100 hover:bg-rose-500 hover:text-white text-rose-600 transition-all shadow-sm"
                        >
                          <Trash2 size={16} />
                        </button>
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
      </div>
    </div>
  );
};

export default ListadoPagos;
