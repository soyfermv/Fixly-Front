import React, { useState, useEffect } from 'react'; // Se agregaron useState y useEffect
import { X, Bell, Save } from 'lucide-react';

const AvisoFormModal = ({ isOpen, onClose, onSave, mode = 'add', initialData }) => {
  if (!isOpen) return null;

  // 1. Estado local para capturar los campos del aviso
  const [form, setForm] = useState({
    titulo: '',
    fraccionamiento: '',
    detalle: '',
    color: 'bg-blue-50'
  });

  // 2. Sincronización del estado con los datos recibidos (edición o reset al abrir)
  useEffect(() => {
    if (isOpen) {
      setForm({
        titulo: initialData?.titulo || '',
        fraccionamiento: initialData?.fraccionamiento || '',
        detalle: initialData?.detalle || '',
        color: initialData?.color || 'bg-blue-50'
      });
    }
  }, [isOpen, initialData]);

  // 3. Manejador de cambios genérico
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-[2rem] p-8 relative w-[95%] max-w-md shadow-2xl border border-gray-100">
        <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition text-gray-400">
          <X size={20} />
        </button>

        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="bg-[#1632A6] text-white p-2 rounded-xl">
              <Bell size={20} />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 tracking-tight uppercase">
              {mode === 'edit' ? 'Editar Aviso' : 'Nuevo Aviso'}
            </h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Título del Aviso</label>
              <input 
                type="text" 
                name="titulo" // Importante para el handleChange
                value={form.titulo}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                placeholder="Ej. Corte de agua"
              />
            </div>
            
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Fraccionamiento</label>
              <select 
                name="fraccionamiento"
                value={form.fraccionamiento}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1 cursor-pointer"
              >
                <option value="">Seleccionar...</option>
                <option value="Palmeras">Palmeras</option>
                <option value="Villareal">Villareal</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Detalle del Aviso</label>
              <textarea 
                name="detalle"
                rows="4"
                value={form.detalle}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1 resize-none"
                placeholder="Describe el aviso aquí..."
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Color de Categoría</label>
              <select 
                name="color"
                value={form.color}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
              >
                <option value="bg-blue-50">Informativo (Azul)</option>
                <option value="bg-amber-50">Urgente (Naranja)</option>
                <option value="bg-rose-50">Alerta (Rojo)</option>
                <option value="bg-emerald-50">Éxito (Verde)</option>
              </select>
            </div>
          </div>

          <button
            onClick={() => onSave(form)} // Ahora envía el objeto form al Listado
            className="w-full bg-[#1632A6] hover:bg-[#1e40af] text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
          >
            {mode === 'edit' ? 'Actualizar Aviso' : 'Publicar Aviso'} <Save size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AvisoFormModal;