import AsyncButton from "../AsyncButton";
import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, Save } from 'lucide-react';
import { getModulos } from '../../services/authServiceTemp';

const PermisoFormContent = ({ isOpen, onClose, onSave }) => {
  const [form, setForm]       = useState({ nombre: '', clave: '', id_modulo: '' });
  const [errors, setErrors]   = useState({});
  const [modulos, setModulos] = useState([]);

  // cargar módulos del backend
  useEffect(() => {
    const fetchModulos = async () => {
      try {
        const { data } = await getModulos();
        setModulos(data);
      } catch (error) {
        console.error('Error al cargar módulos:', error);
      }
    };
    if (isOpen) fetchModulos();
  }, [isOpen]);



  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  // genera clave automática usando el nombre del módulo seleccionado
  const handleNombreChange = (e) => {
    const nombre = e.target.value;
    const moduloSeleccionado = modulos.find(m => m.id === parseInt(form.id_modulo));
    const claveAuto = moduloSeleccionado
      ? `${moduloSeleccionado.nombre.toLowerCase()}.${nombre.toLowerCase().replace(/\s+/g, '_')}`
      : '';
    setForm(prev => ({ ...prev, nombre, clave: claveAuto }));
    if (errors.nombre) setErrors(prev => ({ ...prev, nombre: '' }));
  };

  const handleModuloChange = (e) => {
    const id_modulo = e.target.value;
    const moduloSeleccionado = modulos.find(m => m.id === parseInt(id_modulo));
    const claveAuto = form.nombre && moduloSeleccionado
      ? `${moduloSeleccionado.nombre.toLowerCase()}.${form.nombre.toLowerCase().replace(/\s+/g, '_')}`
      : '';
    setForm(prev => ({ ...prev, id_modulo, clave: claveAuto }));
    if (errors.id_modulo) setErrors(prev => ({ ...prev, id_modulo: '' }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.nombre.trim()) newErrors.nombre    = 'El nombre es requerido';
    if (!form.id_modulo)     newErrors.id_modulo = 'Selecciona un módulo';
    if (!form.clave.trim())  newErrors.clave     = 'La clave es requerida';
    return newErrors;
  };

  const handleSave = () => {
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }
    return onSave(form);
  };

  const inputClass = (field) =>
    `w-full bg-gray-50 border py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1 transition-all
    ${errors[field] ? 'border-rose-300 focus:ring-rose-100' : 'border-gray-200'}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-[2rem] p-8 relative w-[95%] max-w-md shadow-2xl border border-gray-100">

        <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition text-gray-400 border-0 cursor-pointer">
          <X size={20} />
        </button>

        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="bg-[#1632A6] text-white p-2 rounded-xl">
              <ShieldCheck size={20} />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 tracking-tight uppercase">
              Nuevo Permiso
            </h3>
          </div>

          <div className="space-y-4">
            {/* Módulo */}
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Módulo</label>
              <select
                name="id_modulo"
                value={form.id_modulo}
                onChange={handleModuloChange}
                className={`${inputClass('id_modulo')} appearance-none cursor-pointer`}
              >
                <option value="" disabled>Selecciona un módulo</option>
                {modulos.map(m => (
                  <option key={m.id} value={m.id}>{m.nombre}</option>
                ))}
              </select>
              {errors.id_modulo && <p className="text-xs text-rose-500 mt-1 ml-2">{errors.id_modulo}</p>}
            </div>

            {/* Nombre */}
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Nombre del permiso</label>
              <input
                type="text"
                name="nombre"
                value={form.nombre}
                onChange={handleNombreChange}
                className={inputClass('nombre')}
                placeholder="Ej. Ver reportes"
              />
              {errors.nombre && <p className="text-xs text-rose-500 mt-1 ml-2">{errors.nombre}</p>}
            </div>

            {/* Clave */}
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">
                Clave
                <span className="ml-2 normal-case font-normal text-gray-300">· se genera automáticamente</span>
              </label>
              <input
                type="text"
                name="clave"
                value={form.clave}
                onChange={handleChange}
                className={`${inputClass('clave')} font-mono text-sm`}
                placeholder="modulo.accion"
              />
              {errors.clave && <p className="text-xs text-rose-500 mt-1 ml-2">{errors.clave}</p>}
            </div>
          </div>

          <AsyncButton loadingLabel="Guardando..."
            onClick={handleSave}
            className="w-full bg-[#1632A6] hover:bg-[#1e40af] text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 mt-2 border-0 cursor-pointer"
          >
            Guardar Permiso <Save size={18} />
          </AsyncButton>
        </div>
      </div>
    </div>
  );
};

export default function PermisoFormModal(props) {
  return props.isOpen ? <PermisoFormContent {...props} /> : null;
}