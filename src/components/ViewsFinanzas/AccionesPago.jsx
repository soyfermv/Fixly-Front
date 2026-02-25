import React, { useState } from 'react';
import { ACCIONES_PAGOS_DATA } from '../../data/mockData';
import { X, Plus, Settings } from 'lucide-react';
import PagoFormulario from './Pago_Descargaticket';
import AccionFormModal from './AccionFormModal';
import ConfirmDeleteModal from '../ViewsAdministracion/ConfirmDeleteModal';

const AccionesPago = () => {
  const [acciones, setAcciones] = useState(ACCIONES_PAGOS_DATA);
  const [showModal, setShowModal] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [accionSeleccionada, setAccionSeleccionada] = useState(null);
  const [modalMode, setModalMode] = useState('add');

  const verDetalles = (accion) => {
    setAccionSeleccionada(accion);
    setShowModal(true);
  };

  const handleOpenAdd = () => {
    setModalMode('add');
    setAccionSeleccionada(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (accion) => {
    setModalMode('edit');
    setAccionSeleccionada(accion);
    setIsFormOpen(true);
  };

  const handleOpenDelete = (accion) => {
    setAccionSeleccionada(accion);
    setIsDeleteOpen(true);
  };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen font-sans">

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-gray-800 tracking-tight uppercase">
          Acciones de Pagos
        </h2>

        <button
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-all shadow-lg text-sm md:text-base w-full md:w-auto"
        >
          <span className="whitespace-nowrap">Agregar Acción</span> <Plus size={18} />
        </button>
      </div>

      <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100">
        <div className="overflow-x-auto scrollbar-hide">
          {/* Añadimos min-w-[600px] para que el nombre del mantenimiento y las opciones respiren bien */}
          <table className="w-full border-separate border-spacing-y-4 text-center min-w-[600px]">
            <thead>
              <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
                {/* Aplicamos px-6 y whitespace-nowrap para homogeneidad en Mérida */}
                <th className="py-3 px-6 bg-gray-50 rounded-l-xl text-left pl-8 whitespace-nowrap">ID Acción</th>
                <th className="py-3 px-6 bg-gray-50 font-semibold whitespace-nowrap">Nombre Mantenimiento</th>
                <th className="py-3 px-6 bg-gray-50 rounded-r-xl font-semibold whitespace-nowrap">Opciones</th>
              </tr>
            </thead>
            <tbody>
              {acciones.map((accion) => (
                <tr key={accion.id} className="bg-gray-50 group">
                  {/* Celdas con px-6 y prohibición de salto de línea para mantener la simetría */}
                  <td className="py-3 md:py-5 px-6 text-gray-700 font-bold rounded-l-2xl text-left pl-8 whitespace-nowrap">
                    #{accion.id}
                  </td>
                  <td className="py-3 md:py-5 px-6 text-gray-700 font-medium whitespace-nowrap">
                    {accion.nombre}
                  </td>
                  <td className="py-3 md:py-5 px-6 rounded-r-2xl whitespace-nowrap">
                    <div className="flex flex-col sm:flex-row justify-center gap-2 sm:gap-3">
                      <button
                        onClick={() => handleOpenEdit(accion)}
                        className="bg-emerald-400 hover:bg-emerald-500 text-white px-4 md:px-6 py-1 md:py-2 rounded-full text-xs md:text-sm font-semibold shadow-sm transition-all"
                      >
                        Editar
                      </button>

                      <button
                        onClick={() => handleOpenDelete(accion)}
                        className="bg-rose-400 hover:bg-rose-500 text-white px-4 md:px-6 py-1 md:py-2 rounded-full text-xs md:text-sm font-semibold shadow-sm transition-all"
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && accionSeleccionada && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] p-6 md:p-10 relative w-[90%] md:w-[600px] shadow-2xl">
            <button
              className="absolute top-6 right-6 p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition text-gray-500"
              onClick={() => setShowModal(false)}
            >
              <X size={20} />
            </button>
            <PagoFormulario pago={accionSeleccionada} />
          </div>
        </div>
      )}

      <AccionFormModal 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        mode={modalMode}
        initialData={accionSeleccionada}
        onSave={() => setIsFormOpen(false)}
      />

      <ConfirmDeleteModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        userName={`la acción: ${accionSeleccionada?.nombre}`}
        onConfirm={() => setIsDeleteOpen(false)}
      />
    </div>
  );
};

export default AccionesPago;