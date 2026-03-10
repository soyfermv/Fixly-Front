import React, { useState, useEffect } from 'react';
import { X, UserPlus, Save } from 'lucide-react';

const ResidenteFormModal = ({ isOpen, onClose, onSave, mode = 'add', initialData }) => {
  if (!isOpen) return null;

  const [form, setForm] = useState({ nombre: '', email: '', rol: '', celular: '' });

    useEffect(() => {
  if (isOpen) setForm({
    nombre:          initialData?.nombre         || '',
    email:           initialData?.email          || '',
    tipousuario:     initialData?.tipousuario     || '',
    fraccionamiento: initialData?.fraccionamiento || '',
    vivienda:        initialData?.vivienda        || '',
    celular:         initialData?.celular         || '',
  });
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
            <div className="bg-[#1632A6] text-white p-2 rounded-xl">
              <UserPlus size={20} />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 tracking-tight uppercase">
              {isEdit ? 'Editar Residente' : 'Nuevo Residente'}
            </h3>
          </div>

          {/* Formulario */}
          <div className="space-y-4">
            {/* Nombre */}
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Nombre Completo</label>
              <input 
                name="nombre" value={form.nombre} onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                placeholder="Ej. Carlos Mendoza"
              />
            </div>

            {/* Correo Electrónico (Nuevo) */}
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Correo Electrónico</label>
              <input 
                name="email" value={form.email} onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                placeholder="ejemplo@outlook.com"
              />
            </div>

            {/* Rol y Fraccionamiento */}
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="text-xs font-bold text-gray-400 uppercase ml-2">Rol</label>
                <select 
                  name="tipousuario" value={form.tipousuario} onChange={handleChange}
                  className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1 cursor-pointer"
                >
                  <option value="">Seleccionar...</option>
                  <option value="Dueño">Dueño</option>
                  <option value="Residente">Residente</option>
                </select>
              </div>
              <div className="flex-1">
                <label className="text-xs font-bold text-gray-400 uppercase ml-2">Fraccionamiento</label>
                <select 
                  name="fraccionamiento" value={form.fraccionamiento} onChange={handleChange}
                  className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1 cursor-pointer"
                >
                  <option value="">Seleccionar...</option>
                  <option value="Palmeras">Palmeras</option>
                  <option value="Villareal">Villareal</option>
                </select>
              </div>
            </div>

            {/* Lote y Celular */}
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="text-xs font-bold text-gray-400 uppercase ml-2">Lote</label>
                <input 
                  name="vivienda" value={form.vivienda} onChange={handleChange}
                  className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                  placeholder="Ej. Lote 7-A"
                />
              </div>
              <div className="flex-1">
                <label className="text-xs font-bold text-gray-400 uppercase ml-2">Celular</label>
                <input 
                  name="celular" value={form.celular} onChange={handleChange}
                  className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                  placeholder="999..."
                />
              </div>
            </div>
          </div>

          <button
            onClick={() => onSave(form)}
            className="w-full bg-[#1632A6] hover:bg-[#1e40af] text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
          >
            {isEdit ? 'Actualizar Residente' : 'Guardar Residente'} <Save size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResidenteFormModal;