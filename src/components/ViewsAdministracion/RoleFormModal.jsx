import AsyncButton from "../AsyncButton";
import React, { useState } from 'react';
import { X, UserCog, Save } from 'lucide-react';

const RoleFormModalContent = ({ isOpen, onClose, onSave, mode = 'add', initialData }) => {
  const [formData, setFormData] = useState(() => ({
        nombre:      initialData?.nombre      || '',
        descripcion: initialData?.descripcion || '',
      }));



  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-[2rem] p-8 relative w-[95%] max-w-md shadow-2xl border border-gray-100">
        
        {/* Botón cerrar */}
        <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition text-gray-400">
          <X size={20} />
        </button>

        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="bg-[#1632A6] text-white p-2 rounded-xl">
              <UserCog size={20} />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 tracking-tight uppercase">
              {mode === 'edit' ? 'Editar Rol' : 'Nuevo Rol'}
            </h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Nombre del Rol</label>
              <input 
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                placeholder="Ej. Administrador"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Descripción</label>
              <textarea
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                rows={3}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1 resize-none"
                placeholder="Ej. Acceso total al sistema"
              />
            </div>
          </div>

          <AsyncButton loadingLabel="Guardando..."
            onClick={() => onSave(formData)}
            className="w-full bg-[#1632A6] hover:bg-[#1e40af] text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
          >
            {mode === 'edit' ? 'Actualizar Rol' : 'Guardar Rol'} <Save size={18} />
          </AsyncButton>
        </div>
      </div>
    </div>
  );
};

export default function RoleFormModal(props) {
  return props.isOpen ? <RoleFormModalContent key={props.initialData?.id ?? props.mode ?? 'new'} {...props} /> : null;
}