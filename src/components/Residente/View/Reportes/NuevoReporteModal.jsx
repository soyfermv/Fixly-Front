import React, { useState } from "react";
import { X, ClipboardList, Send } from "lucide-react";

const NuevoReporteModal = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    titulo: "",
    area: "Administracion",
    descripcion: ""
  });

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
        
        {/* Header del Modal */}
        <div className="bg-[#1e3a6e] p-6 text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-xl">
              <ClipboardList size={20} />
            </div>
            <h3 className="font-bold text-lg">Nuevo reporte</h3>
          </div>
          <button 
            onClick={onClose}
            className="hover:bg-white/10 p-2 rounded-full transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Cuerpo del Formulario */}
        <form onSubmit={handleFormSubmit} className="p-8 space-y-5">
          
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">
              Título del reporte
            </label>
            <input
              type="text"
              name="titulo"
              required
              placeholder="Ej. Falla en luminaria"
              className="w-full px-5 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[#1e3a6e] outline-none text-gray-700"
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">
              Área involucrada
            </label>
            <select
              name="area"
              className="w-full px-5 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[#1e3a6e] outline-none text-gray-700 appearance-none cursor-pointer"
              onChange={handleChange}
            >
              <option value="Administracion">Administración</option>
              <option value="Fraccionamiento">Fraccionamiento / Áreas comunes</option>
              <option value="Seguridad">Seguridad / Vigilancia</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">
              Descripción detallada
            </label>
            <textarea
              name="descripcion"
              required
              rows="4"
              placeholder="Describe lo ocurrido..."
              className="w-full px-5 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[#1e3a6e] outline-none text-gray-700 resize-none"
              onChange={handleChange}
            />
          </div>

          {/* Botones de Acción */}
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              className="flex-1 bg-[#1e3a6e] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#163266] active:scale-95 transition-all shadow-lg"
            >
              <Send size={18} />
              Realizar
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border-2 border-gray-100 text-gray-500 py-4 rounded-2xl font-bold hover:bg-gray-50 active:scale-95 transition-all"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NuevoReporteModal;