import AsyncButton from "../AsyncButton";
import React, { useState, useRef } from 'react';
import { X, UserPlus, Save, Camera } from 'lucide-react';
import { showMessage } from '../../Utils/systemMessages';

const ResidenteFormModalContent = ({ isOpen, onClose, onSave, mode = 'add', initialData }) => {
  const isEdit = mode === 'edit';
  const fileInputRef = useRef(null);

  const [form, setForm] = useState(() => ({
        nombre: initialData?.nombre?.split(' ')[0] || '',
        apellido_paterno: initialData?.nombre?.split(' ')[1] || '',
        apellido_materno: initialData?.nombre?.split(' ')[2] || '',
        email: initialData?.email || '',
        telefono: initialData?.telefono || '',
        activo: initialData?.activo ?? true,
        password: ''
      }));

  const [fotoPreview, setFotoPreview] = useState(initialData?.foto_perfil || null);
  const [fotoFile, setFotoFile] = useState(null);
  const [errorTelefono, setErrorTelefono] = useState('');



  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'telefono') {
      const digitos = value.replace(/\D/g, '');
      const nacional = digitos.length === 12 && digitos.startsWith('52') ? digitos.slice(2) : digitos;
      setForm(prev => ({ ...prev, telefono: nacional.slice(0, 10) }));
      setErrorTelefono('');
      return;
    }
    setForm(prev => ({ ...prev, [name]: e.target.type === 'checkbox' ? e.target.checked : value }));
  };

  const handleFotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFotoFile(file);
    setFotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = () => {
    if (form.telefono && !/^[0-9]{10}$/.test(form.telefono)) {
      setErrorTelefono('El celular debe tener exactamente 10 dígitos, sin +52.');
      return;
    }
    if (!form.nombre || !form.email) {
      showMessage("Nombre y correo son obligatorios");
      return;
    }

    if (!isEdit) {
      if (!form.password || form.password.length < 8) {
        showMessage("La contraseña debe tener al menos 8 caracteres");
        return;
      }
    }

    const formData = new FormData();
    formData.append('nombre', form.nombre);
    formData.append('activo', form.activo ? '1' : '0');
    formData.append('apellido_paterno', form.apellido_paterno);
    formData.append('apellido_materno', form.apellido_materno);
    formData.append('email', form.email);
    formData.append('telefono', form.telefono);

    if (!isEdit) {
      formData.append('password', form.password);
    } else if (form.password) {
      formData.append('password', form.password);
    }

    if (fotoFile) {
      formData.append('foto_perfil', fotoFile);
    }

    if (isEdit) {
      formData.append('_method', 'PUT');
    }

    return onSave(formData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-[2rem] p-8 relative w-[95%] max-w-md shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto">
        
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

          {/* FOTO */}
          <div className="flex flex-col items-center gap-2">
            <div
              onClick={() => fileInputRef.current.click()}
              className="w-24 h-24 rounded-full border-4 border-dashed border-gray-200 flex items-center justify-center cursor-pointer hover:border-blue-300 transition overflow-hidden bg-gray-50"
            >
              {fotoPreview ? (
                <img src={fotoPreview} alt="foto" className="w-full h-full object-cover" />
              ) : (
                <Camera size={28} className="text-gray-300" />
              )}
            </div>
            <span className="text-xs text-gray-400">Foto de perfil (opcional)</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFotoChange}
            />
          </div>

          {isEdit && <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-gray-50 p-4 text-sm text-gray-700"><input type="checkbox" name="activo" checked={form.activo} onChange={handleChange} className="h-4 w-4 accent-blue-700" />Cuenta activa</label>}
          {/* FORM */}
          <div className="space-y-4">

            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Nombre</label>
              <input 
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                placeholder="Ej. Carlos"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Apellido Paterno</label>
              <input 
                name="apellido_paterno"
                value={form.apellido_paterno}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                placeholder="Ej. Mendoza"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Apellido Materno</label>
              <input 
                name="apellido_materno"
                value={form.apellido_materno}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                placeholder="Ej. López"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Correo Electrónico</label>
              <input 
                name="email"
                value={form.email}
                onChange={handleChange}
                type="email"
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                placeholder="ejemplo@correo.com"
              />
            </div>

            <div>
              <label htmlFor="residente-telefono" className="text-xs font-bold text-gray-400 uppercase ml-2">Celular (México)</label>
              <input 
                id="residente-telefono"
                name="telefono"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                aria-invalid={Boolean(errorTelefono)}
                aria-describedby="residente-telefono-ayuda residente-telefono-error"
                value={form.telefono}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                placeholder="9991234567"
              />
              <p id="residente-telefono-ayuda" className="mt-1 ml-2 text-xs text-gray-500">10 dígitos, sin +52 · {String(form.telefono).length}/10</p>
              <p id="residente-telefono-error" role="alert" className="mt-1 ml-2 text-xs text-red-600">{errorTelefono}</p>
            </div>

            {!isEdit && (
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase ml-2">Contraseña</label>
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

          <AsyncButton loadingLabel="Guardando..."
            onClick={handleSubmit}
            className="w-full bg-[#1632A6] hover:bg-[#1e40af] text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
          >
            {isEdit ? 'Actualizar Residente' : 'Guardar Residente'}
            <Save size={18} />
          </AsyncButton>

        </div>
      </div>
    </div>
  );
};

export default function ResidenteFormModal(props) {
  return props.isOpen ? <ResidenteFormModalContent key={props.initialData?.id ?? props.mode ?? 'new'} {...props} /> : null;
}
