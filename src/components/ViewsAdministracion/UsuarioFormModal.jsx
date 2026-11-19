import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { X, UserPlus, Save } from 'lucide-react';
import { getRoles } from '../../services/authServiceTemp';
import { showMessage } from '../../Utils/systemMessages';
import ProfilePhotoPicker from '../ProfilePhotoPicker';
import AsyncButton from '../AsyncButton';
import { playSaveSound } from '../../Utils/sounds';

const UsuarioFormModalContent = ({ isOpen, onClose, onSave, mode = 'add', initialData }) => {
  const [form, setForm] = useState(() => ({
        activo: initialData?.activo ?? true,
        nombre:           initialData?.nombre           || '',
        apellido_paterno: initialData?.apellido_paterno || '',
        apellido_materno: initialData?.apellido_materno || '',
        email:            initialData?.email            || '',
        password:         '', // nunca pre-llenar password
        id_rol:           initialData?.id_rol           || '',
        telefono:         initialData?.telefono         || '',
      }));
  const [roles, setRoles] = useState([]);
  const [photo, setPhoto] = useState(null);

  // Cargar roles de la API
  useEffect(() => {
    getRoles().then(res => setRoles(res.data)).catch(console.error);
  }, []);

  // Llenar formulario al abrir modal


  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: e.target.type === 'checkbox' ? e.target.checked : value }));
  };

  const isEdit = mode === 'edit';

  const handleSubmit = () => {
    // Validaciones frontend
    if (!form.nombre || !form.email || !form.id_rol) {
      showMessage('Completa los campos obligatorios: Nombre, Email y Rol');
      return;
    }
    if (!isEdit && (!form.password || form.password.length < 8)) {
      showMessage('Ingresa una contraseña de al menos 8 caracteres');
      return;
    }

    const data = { ...form };
    if (isEdit && !data.password) delete data.password;

    if (photo) {
      const payload = new FormData();
      Object.entries(data).forEach(([key, value]) => payload.append(key, typeof value === 'boolean' ? (value ? '1' : '0') : value ?? ''));
      payload.append('foto_perfil', photo);
      return onSave(payload);
    } else {
      return onSave(data);
    }
  };

  // ⚡ Si no está abierto, no renderizamos nada en el portal
  if (!isOpen) return null;

  // Render en portal para evitar conflictos de hooks
  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-[2rem] p-8 relative w-[95%] max-w-md shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto">

        <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition text-gray-400">
          <X size={20} />
        </button>

        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="bg-[#1d3557] text-white p-2 rounded-xl"><UserPlus size={20} /></div>
            <h3 className="text-2xl font-bold text-gray-800 tracking-tight uppercase">{isEdit ? 'Editar Usuario' : 'Agregar Usuario'}</h3>
          </div>

          <ProfilePhotoPicker currentPhoto={initialData?.foto_perfil} file={photo} onChange={setPhoto} />
          <div className="space-y-4">
            {isEdit && <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-gray-50 p-4 text-sm text-gray-700"><input type="checkbox" name="activo" checked={form.activo} onChange={handleChange} className="h-4 w-4 accent-blue-700" />Cuenta activa</label>}
            {/* Nombre */}
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Nombre</label>
              <input type="text" name="nombre" value={form.nombre} onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                placeholder="Ej. Juan" />
            </div>

            {/* Apellidos */}
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="text-xs font-bold text-gray-400 uppercase ml-2">Apellido paterno</label>
                <input type="text" name="apellido_paterno" value={form.apellido_paterno} onChange={handleChange}
                  className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                  placeholder="Pérez" />
              </div>
              <div className="flex-1">
                <label className="text-xs font-bold text-gray-400 uppercase ml-2">Apellido materno</label>
                <input type="text" name="apellido_materno" value={form.apellido_materno} onChange={handleChange}
                  className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                  placeholder="García" />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Correo Electrónico</label>
              <input type="email" name="email" value={form.email} onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                placeholder="usuario@ejemplo.mx" />
            </div>

            {/* Password */}
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">{isEdit ? 'Nueva contraseña (opcional)' : 'Contraseña'}</label>
              <input type="password" name="password" value={form.password} onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                placeholder="Mínimo 8 caracteres" />
            </div>

            {/* Rol */}
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Rol del Sistema</label>
              <select name="id_rol" value={form.id_rol} onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1 appearance-none cursor-pointer">
                <option value="" disabled>Selecciona un rol</option>
                {roles.map(rol => <option key={rol.id} value={rol.id}>{rol.nombre}</option>)}
              </select>
            </div>

            {/* Teléfono */}
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Número Celular</label>
              <input type="text" name="telefono" value={form.telefono} onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                placeholder="Ej. 999 000 0000" />
            </div>
          </div>

          <AsyncButton loadingLabel="Guardando..." onClick={() => { playSaveSound(); return handleSubmit(); }} data-no-save-sound className="w-full bg-[#1632A6] hover:bg-[#1e40af] text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 mt-2">
            {isEdit ? 'Actualizar Cambios' : 'Guardar Usuario'} <Save size={18} />
          </AsyncButton>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default function UsuarioFormModal(props) {
  return props.isOpen ? <UsuarioFormModalContent key={props.initialData?.id ?? props.mode ?? 'new'} {...props} /> : null;
}
