import React, { useState, useEffect } from 'react';import { X, UserPlus, Save } from 'lucide-react';
import { ROLES_DATA } from '../../data/mockData';

const UsuarioFormModal = ({ isOpen, onClose, onSave, mode = 'add', initialData }) => {
  if (!isOpen) return null;
  const [form, setForm] = useState({ nombre: '', email: '', rol: '', celular: '' });

    useEffect(() => {
      if (isOpen) {
        setForm({
          nombre:  initialData?.nombre  || '',
          email:   initialData?.email   || '',
          rol:     initialData?.rol     || '',
          celular: initialData?.celular || '',
        });
      }
    }, [isOpen, initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };
  const isEdit = mode === 'edit';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-[2rem] p-8 relative w-[95%] max-w-md shadow-2xl border border-gray-100">
        
        {/* Botón cerrar */}
        <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition text-gray-400">
          <X size={20} />
        </button>

        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="bg-[#1d3557] text-white p-2 rounded-xl">
              <UserPlus size={20} />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 tracking-tight uppercase">
              {isEdit ? 'Editar Usuario' : 'Agregar Usuario'}
            </h3>
          </div>

          {/* Formulario */}
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Nombre Completo</label>
              <input 
                type="text" 
                name='nombre'
                value={form.nombre}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                placeholder="Ej. Juan Pérez"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Correo Electrónico</label>
              <input 
                type="email" 
                name='email'
                value={form.email}
                onChange={handleChange}
                defaultValue={initialData?.email || ''}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                placeholder="Ej. usuario@fixly.mx"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Rol del Sistema</label>
              <select 
                name='rol'
                onChange={handleChange}
                value={form.rol}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1 appearance-none cursor-pointer"
              >
                <option value="" disabled>Selecciona un rol</option>
                {ROLES_DATA.map((rol) => (
                  <option key={rol.id} value={rol.nombre}>
                    {rol.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Número Celular</label>
              <input
                name='celular' 
                type="text" 
                value={form.celular}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                placeholder="Ej. 999 000 0000"
              />
            </div>
          </div>

          <button
            onClick={() => onSave(form)}
            className="w-full bg-[#1632A6] hover:bg-[#1e40af] text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
          >
            {isEdit ? 'Actualizar Cambios' : 'Guardar Usuario'} <Save size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default UsuarioFormModal;