import AsyncButton from "../AsyncButton";
import React, { useState } from 'react'; // Se agregaron los hooks
import { X, Settings, Save } from 'lucide-react';

const AccionFormModalContent = ({ onClose, onSave, mode = 'add', initialData }) => {

  // 1. Estado local para manejar el input
  const [form, setForm] = useState(() => ({
        nombre: initialData?.nombre || ''
      }));

  // 2. Efecto para cargar los datos si es modo edición


  // 3. Manejador de cambios en el input
  const handleChange = (e) => {
    setForm({ nombre: e.target.value });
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
              <Settings size={20} />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 tracking-tight uppercase">
              {mode === 'edit' ? 'Editar Acción' : 'Nueva Acción'}
            </h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2 tracking-widest">Nombre de la Acción</label>
              <input 
                type="text" 
                name="nombre"
                value={form.nombre} // Componente controlado
                onChange={handleChange} // Actualiza el estado al escribir
                className="w-full bg-gray-50 border border-gray-200 py-4 px-6 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-bold mt-2"
                placeholder="Ej. Mantenimiento de Elevadores"
              />
            </div>
          </div>

          <AsyncButton loadingLabel="Guardando..."
            onClick={() => onSave(form)} // Ahora envía los datos recolectados
            className="w-full bg-[#1632A6] hover:bg-[#1e40af] text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
          >
            {mode === 'edit' ? 'Actualizar Acción' : 'Guardar Acción'} <Save size={18} />
          </AsyncButton>
        </div>
      </div>
    </div>
  );
};

export default function AccionFormModal(props) {
  return props.isOpen ? <AccionFormModalContent key={props.initialData?.id ?? props.mode ?? 'new'} {...props} /> : null;
}