import React, { useState, useEffect } from 'react';
import { X, UserPlus, Save } from 'lucide-react';

const ResidenteFormModal = ({ isOpen, onClose, onSave, mode = 'add', initialData }) => {
  const isEdit = mode === 'edit';

  const [form, setForm] = useState({
    nombre: '',
    apellido_paterno: '',
    apellido_materno: '',
    email: '',
    telefono: '',
    password: ''
  });

  useEffect(() => {
    if (isOpen) {
      setForm({
        nombre: initialData?.nombre?.split(' ')[0] || '',
        apellido_paterno: initialData?.nombre?.split(' ')[1] || '',
        apellido_materno: initialData?.nombre?.split(' ')[2] || '',
        email: initialData?.email || '',
        telefono: initialData?.telefono || '',
        password: ''
      });
    }
  }, [isOpen, initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = () => {
    if (!form.nombre || !form.email) {
      alert("Nombre y correo son obligatorios");
      return;
    }

    const data = {
      nombre: form.nombre,
      apellido_paterno: form.apellido_paterno,
      apellido_materno: form.apellido_materno,
      email: form.email,
      telefono: form.telefono
    };

    if (!isEdit) {
      if (!form.password || form.password.length < 8) {
        alert("La contraseña debe tener al menos 8 caracteres");
        return;
      }
      data.password = form.password;
    } else if (form.password) {
      data.password = form.password;
    }

    onSave(data);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-[2rem] p-8 relative w-[95%] max-w-md shadow-2xl border border-gray-100">
        
        <button 
          onClick={onClose} 
          className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition text-gray-400"
        >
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

          {/* FORM */}
          <div className="space-y-4">

            {/* Nombre */}
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">
                Nombre
              </label>
              <input 
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                placeholder="Ej. Carlos"
              />
            </div>

            {/* Apellido paterno */}
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">
                Apellido Paterno
              </label>
              <input 
                name="apellido_paterno"
                value={form.apellido_paterno}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                placeholder="Ej. Mendoza"
              />
            </div>

            {/* Apellido materno */}
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">
                Apellido Materno
              </label>
              <input 
                name="apellido_materno"
                value={form.apellido_materno}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                placeholder="Ej. López"
              />
            </div>

            {/* Email */}
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">
                Correo Electrónico
              </label>
              <input 
                name="email"
                value={form.email}
                onChange={handleChange}
                type="email"
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                placeholder="ejemplo@correo.com"
              />
            </div>

            {/* Teléfono */}
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">
                Teléfono
              </label>
              <input 
                name="telefono"
                value={form.telefono}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                placeholder="999..."
              />
            </div>

          {/* Password SOLO EN CREAR */}
          {!isEdit && (
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">
                Contraseña
              </label>
              <input 
                name="password"
                value={form.password}
                onChange={handleChange}
                type="password"
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                placeholder="********"
              />
            </div>
          )}

          </div>

          <button
            onClick={handleSubmit}
            className="w-full bg-[#1632A6] hover:bg-[#1e40af] text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
          >
            {isEdit ? 'Actualizar Residente' : 'Guardar Residente'}
            <Save size={18} />
          </button>

        </div>
      </div>
    </div>
  );
};

export default ResidenteFormModal;