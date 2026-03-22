import React, { useState } from "react";
import { Search, ChevronRight, DollarSign, Calendar, CreditCard } from "lucide-react";
import RealizarPagoModal from "./RealizarPagoModal";

const PagosResidente = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Datos mockeados basados en tu mockup
  const [pagos] = useState([
    { 
      id: 1, 
      concepto: "Pago Febrero 2026", 
      monto: "2,100", 
      fecha: "10/02/2026", 
      estatus: "Pendiente", 
      color: "text-orange-500 border-orange-500 bg-orange-50" 
    },
    { 
      id: 2, 
      concepto: "Pago Enero 2026", 
      monto: "2,100", 
      fecha: "05/01/2026", 
      estatus: "Realizado", 
      color: "text-green-600 border-green-600 bg-green-50" 
    },
    { 
      id: 3, 
      concepto: "Pago Diciembre 2025", 
      monto: "2,100", 
      fecha: "02/12/2025", 
      estatus: "Realizado", 
      color: "text-green-600 border-green-600 bg-green-50" 
    },
  ]);

  return (
    <div className="flex flex-col gap-6">
      
      {/* Tarjeta Principal */}
      <div className="bg-white rounded-[2.5rem] p-8 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Fracc. Palmeras</p>
            <h2 className="text-2xl font-bold text-gray-800">Mis pagos</h2>
          </div>
          
          {/* Botón para pagar desde aquí también */}
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-[#1e8449] text-white p-4 rounded-full shadow-lg hover:scale-110 active:scale-95 transition-all"
            title="Nuevo Pago"
          >
            <DollarSign size={24} />
          </button>
        </div>

        {/* Buscador */}
        <div className="relative mb-8">
          <Search className="absolute left-4 top-3.5 text-gray-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Buscar por mes o concepto..." 
            className="w-full pl-12 pr-4 py-3.5 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-[#1e8449] outline-none text-sm transition-all"
          />
        </div>

        {/* Listado de Pagos */}
        <div className="space-y-4">
          {pagos.map((pago) => (
            <div 
              key={pago.id}
              className="flex items-center justify-between p-5 border border-gray-100 rounded-3xl hover:bg-gray-50 transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-2xl ${pago.estatus === 'Realizado' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-500'}`}>
                  <CreditCard size={20} />
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-gray-700 group-hover:text-[#1e3a6e] transition-colors">
                    {pago.concepto}
                  </span>
                  <div className="flex items-center gap-2 text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                    <Calendar size={12} />
                    {pago.fecha}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right mr-2">
                  <p className="text-sm font-black text-gray-800">${pago.monto}</p>
                  <p className="text-[9px] text-gray-400 font-bold uppercase">MXN</p>
                </div>
                <span className={`hidden sm:block px-4 py-1.5 rounded-full border text-[9px] font-black uppercase tracking-widest ${pago.color}`}>
                  {pago.estatus}
                </span>
                <ChevronRight size={18} className="text-gray-300 group-hover:text-[#1e3a6e]" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Info Card - Resumen rápido */}
      <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-6 rounded-[2rem] shadow-sm border-b-4 border-green-500">
              <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Total Pagado</p>
              <p className="text-xl font-black text-gray-800">$4,200</p>
          </div>
          <div className="bg-white p-6 rounded-[2rem] shadow-sm border-b-4 border-orange-500">
              <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Por Pagar</p>
              <p className="text-xl font-black text-gray-800">$2,100</p>
          </div>
      </div>

      {/* Modal de Pago */}
      <RealizarPagoModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSubmit={(d) => console.log("Pago enviado:", d)} 
      />

    </div>
  );
};

export default PagosResidente;