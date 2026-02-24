import React, { useState } from 'react';
import { ACCIONES_PAGOS_DATA } from '../../data/mockData';
import { X, Plus } from 'lucide-react';
import PagoFormulario from './Pago_Descargaticket'; // Asegúrate de la ruta correcta

const AccionesPago = () => {
  const [acciones, setAcciones] = useState(ACCIONES_PAGOS_DATA);
  const [showModal, setShowModal] = useState(false);
  const [accionSeleccionada, setAccionSeleccionada] = useState(null);

  // Abrir modal
  const verDetalles = (accion) => {
    setAccionSeleccionada(accion);
    setShowModal(true);
  };

  // Funciones para botones
  const editarAccion = (accionId) => {
    console.log("Editar acción", accionId);
    // Aquí iría tu lógica de edición
  };

  const eliminarAccion = (accionId) => {
    if (window.confirm("¿Deseas eliminar esta acción?")) {
      setAcciones(acciones.filter(a => a.id !== accionId));
    }
  };

  // Función para agregar una acción nueva
  const agregarAccion = () => {
    const nuevoId = acciones.length + 1;
    const nuevaAccion = { id: nuevoId, nombre: "Nueva Acción" };
    setAcciones([...acciones, nuevaAccion]);
  };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen">

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 tracking-tight">
          Acciones de Pagos
        </h2>

        {/* Botón Agregar */}
        <button
          onClick={agregarAccion}
          className="flex items-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-all shadow-lg text-sm md:text-base"
        >Agregar Acción
          <Plus size={18} />
          
        </button>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100 overflow-x-auto">
        <table className="w-full border-separate border-spacing-y-4 text-center min-w-[400px] md:min-w-full">
          <thead>
            <tr className="text-gray-600 text-xs md:text-sm font-bold">
              <th className="py-3 bg-gray-50 rounded-xl">ID Acción</th>
              <th className="py-3 bg-gray-50 rounded-xl">Nombre Mantenimiento</th>
              <th className="py-3 bg-gray-50 rounded-xl">Opciones</th>
            </tr>
          </thead>
          <tbody>
            {acciones.map((accion) => (
              <tr key={accion.id} className="bg-gray-50">
                <td className="py-3 md:py-5 text-gray-700 font-normal">{accion.id}</td>
                <td className="py-3 md:py-5 text-gray-700 font-normal">{accion.nombre}</td>
                <td className="py-3 md:py-5">
                  <div className="flex flex-col sm:flex-row justify-center gap-2 sm:gap-3">
                    <button
                      onClick={() => editarAccion(accion.id)}
                      className="bg-emerald-400 hover:bg-emerald-500 text-white px-4 md:px-6 py-1 md:py-2 rounded-full text-xs md:text-sm font-semibold shadow-sm transition-all w-full sm:w-auto"
                    >
                      Editar
                    </button>

                    <button
                      onClick={() => eliminarAccion(accion.id)}
                      className="bg-rose-400 hover:bg-rose-500 text-white px-4 md:px-6 py-1 md:py-2 rounded-full text-xs md:text-sm font-semibold shadow-sm transition-all w-full sm:w-auto"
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

      {/* Modal */}
      {showModal && accionSeleccionada && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl p-6 md:p-10 relative w-[90%] md:w-[600px] shadow-2xl">
            <button
              className="absolute top-4 right-4 p-2 bg-gray-200 rounded-full hover:bg-gray-300 transition"
              onClick={() => setShowModal(false)}
            >
              <X size={20} />
            </button>
            <PagoFormulario pago={accionSeleccionada} />
          </div>
        </div>
      )}
    </div>
  );
};

export default AccionesPago;