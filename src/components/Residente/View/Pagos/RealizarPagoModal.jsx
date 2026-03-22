import React, { useState } from "react";
import { X, DollarSign, CreditCard, Landmark } from "lucide-react";

const RealizarPagoModal = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    monto: "", // Iniciamos vacío para que el usuario escriba
    concepto: "Mantenimiento Mensual",
    metodo: "Tarjeta"
  });

  if (!isOpen) return null;

  const handleMontoChange = (e) => {
    // Solo permitimos números y un punto decimal
    const val = e.target.value;
    if (/^\d*\.?\d{0,2}$/.test(val)) {
      setFormData({ ...formData, monto: val });
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formData.monto || parseFloat(formData.monto) <= 0) {
      alert("Por favor ingresa un monto válido");
      return;
    }
    onSubmit(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
        
        {/* Header - Azul Fixly */}
        <div className="bg-[#1e3a6e] p-6 text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-xl">
              <CreditCard size={20} />
            </div>
            <h3 className="font-bold text-lg">Realizar pago</h3>
          </div>
          <button onClick={onClose} className="hover:bg-white/10 p-2 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleFormSubmit} className="p-8 space-y-6">
          
          {/* Input de Monto Estilizado */}
          <div className="bg-gray-50 rounded-3xl p-6 text-center border-2 border-dashed border-gray-200 focus-within:border-[#1e8449] transition-all">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Monto a pagar</p>
            <div className="flex items-center justify-center text-[#1e8449]">
              <span className="text-2xl font-bold mr-1">$</span>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={formData.monto}
                onChange={handleMontoChange}
                className="bg-transparent text-4xl font-black w-full text-center outline-none border-none focus:ring-0 placeholder:text-gray-300"
                autoFocus
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">
              Concepto
            </label>
            <select
              name="concepto"
              value={formData.concepto}
              className="w-full px-5 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[#1e3a6e] outline-none text-gray-700 appearance-none cursor-pointer"
              onChange={(e) => setFormData({...formData, concepto: e.target.value})}
            >
              <option value="Mantenimiento Mensual">Mantenimiento Mensual</option>
              <option value="Mantenimiento Anual">Mantenimiento Anual</option>
              <option value="Seguridad y Vigilancia">Seguridad y Vigilancia</option>
              <option value="Cuota Extraordinaria">Cuota Extraordinaria</option>
              <option value="Multa / Recargo">Multa / Recargo</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">
              Método de pago
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFormData({...formData, metodo: 'Tarjeta'})}
                className={`flex items-center justify-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                  formData.metodo === 'Tarjeta' ? "border-[#1e3a6e] bg-blue-50 text-[#1e3a6e]" : "border-gray-100 text-gray-400"
                }`}
              >
                <CreditCard size={18} />
                <span className="text-sm font-bold">Tarjeta</span>
              </button>
              <button
                type="button"
                onClick={() => setFormData({...formData, metodo: 'Transferencia'})}
                className={`flex items-center justify-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                  formData.metodo === 'Transferencia' ? "border-[#1e3a6e] bg-blue-50 text-[#1e3a6e]" : "border-gray-100 text-gray-400"
                }`}
              >
                <Landmark size={18} />
                <span className="text-sm font-bold">SPEI</span>
              </button>
            </div>
          </div>

          {/* Botones */}
          <div className="flex flex-col gap-3 pt-2">
            <button
              type="submit"
              className="w-full bg-[#1e8449] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#166534] active:scale-95 transition-all shadow-lg"
            >
              <DollarSign size={20} />
              Confirmar Pago
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full text-gray-400 py-2 text-sm font-semibold hover:text-gray-600 transition-colors"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RealizarPagoModal;