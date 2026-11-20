import React, { useState, useEffect } from 'react';
import { X, Bell, Save } from 'lucide-react';
import { getRoles } from '../../services/authServiceTemp';
import { playSaveSound } from '../../Utils/sounds';

const AvisoFormModal = ({ isOpen, onClose, onSave, mode = 'add', initialData }) => {
  const [form, setForm] = useState({
    titulo: '',
    descripcion: '',
    fecha: '',
    fecha_expiracion: '',
    id_rol: '',
    activo: true,
  });

  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isEdit = mode === 'edit';

  // 🔹 Cargar roles
  useEffect(() => {
    getRoles()
      .then(res => setRoles(res.data))
      .catch(() => setRoles([]));
  }, []);

  // 🔹 Cargar datos al abrir
  useEffect(() => {
    if (isOpen) {
      setForm({
        titulo: initialData?.titulo || '',
        descripcion: initialData?.descripcion || '',
        fecha: initialData?.fecha?.slice(0, 10) || new Date().toISOString().slice(0, 10),
        fecha_expiracion: initialData?.fecha_expiracion?.slice(0, 10) || '',
        id_rol: initialData?.id_rol || '',
        activo: initialData?.activo ?? true,
      });

      setError('');
    }
  }, [isOpen, initialData]);

  // 🔹 Manejo de inputs
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // 🔹 Validación + envío
  const handleSubmit = async () => {
    if (!form.titulo.trim() || !form.descripcion.trim()) {
      setError('Título y descripción son obligatorios');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const payload = {
        ...form,
        fecha_expiracion: form.fecha_expiracion || null,
        id_rol: form.id_rol || null,
      };

      await onSave(payload);

    } catch (err) {
      console.error(err);
      setError('Error al guardar el aviso');
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Cerrar y limpiar
  const handleClose = () => {
    setForm({
      titulo: '',
      descripcion: '',
      fecha: '',
      fecha_expiracion: '',
      id_rol: '',
      activo: true,
    });
    setError('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-[2rem] p-8 relative w-[95%] max-w-md shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto">
        
        {/* Cerrar */}
        <button onClick={handleClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 text-gray-400">
          <X size={20} />
        </button>

        <div className="flex flex-col gap-6">

          {/* Header */}
          <div className="flex items-center gap-3">
            <div className="bg-[#1632A6] text-white p-2 rounded-xl">
              <Bell size={20} />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 uppercase">
              {isEdit ? 'Editar Aviso' : 'Nuevo Aviso'}
            </h3>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-100 text-red-600 px-4 py-2 rounded-xl text-sm font-medium">
              {error}
            </div>
          )}

          <div className="space-y-4">

            {/* Título */}
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Título</label>
              <input
                type="text"
                name="titulo"
                value={form.titulo}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Descripción */}
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Descripción</label>
              <textarea
                name="descripcion"
                rows={4}
                value={form.descripcion}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 resize-none"
              />
            </div>

            {/* Fechas */}
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="text-xs font-bold text-gray-400 uppercase ml-2">Fecha</label>
                <input
                  type="date"
                  name="fecha"
                  value={form.fecha}
                  onChange={handleChange}
                  className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl"
                />
              </div>

              <div className="flex-1">
                <label className="text-xs font-bold text-gray-400 uppercase ml-2">Expira</label>
                <input
                  type="date"
                  name="fecha_expiracion"
                  value={form.fecha_expiracion}
                  onChange={handleChange}
                  className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl"
                />
              </div>
            </div>

            {/* Rol */}
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Dirigido a</label>
              <select
                name="id_rol"
                value={form.id_rol}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl cursor-pointer"
              >
                <option value="">Todos</option>
                {roles.map(rol => (
                  <option key={rol.id} value={rol.id}>
                    {rol.nombre}
                  </option>
                ))}
              </select>
            </div>

            {/* Activo */}
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="activo"
                checked={form.activo}
                onChange={handleChange}
                className="w-4 h-4 accent-[#1632A6]"
              />
              <span className="text-sm text-gray-600">Publicar aviso activo</span>
            </label>

          </div>

          {/* Botón */}
          <button
            onClick={() => { playSaveSound(); return handleSubmit(); }}
            disabled={loading}
            className="w-full bg-[#1632A6] hover:bg-[#1e40af] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? 'Guardando...' : (isEdit ? 'Actualizar Aviso' : 'Publicar Aviso')}
            <Save size={18} />
          </button>

        </div>
      </div>
    </div>
  );
};

export default AvisoFormModal;
