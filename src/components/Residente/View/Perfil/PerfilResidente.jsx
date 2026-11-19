import React, { useState, useEffect, useRef } from "react";
import { User, Mail, Phone, MapPin, KeyRound, Save, Camera } from "lucide-react";
import { getInicialNombre } from "../../../../helpers/helpers";
import { getPerfil, updatePerfil } from "../../../../services/authServiceTemp";
import { playSaveSound } from "../../../../Utils/sounds";
import SoundPreferenceToggle from "../../../SoundPreferenceToggle";

const PerfilResidente = () => {
  const [user, setUser] = useState(null);
  const [fraccionamiento, setFraccionamiento] = useState(null);
  const [form, setForm] = useState({
    nombre: '',
    apellido_paterno: '',
    apellido_materno: '',
    email: '',
    telefono: '',
    password: '',
    confirmar_password: ''
  });
  const [fotoPreview, setFotoPreview] = useState(null);
  const [fotoFile, setFotoFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const f = localStorage.getItem("fraccionamiento");
    if (f) setFraccionamiento(JSON.parse(f));

    const fetchPerfil = async () => {
      try {
        const res = await getPerfil();
        const u = res.data;
        setUser(u);
        setForm({
          nombre: u.nombre || '',
          apellido_paterno: u.apellido_paterno || '',
          apellido_materno: u.apellido_materno || '',
          email: u.email || '',
          telefono: u.telefono || '',
          password: '',
          confirmar_password: ''
        });
        setFotoPreview(u.foto_perfil || null);
      } catch (error) {
        console.error("Error al cargar perfil:", error);
      }
    };

    fetchPerfil();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleFotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFotoFile(file);
    setFotoPreview(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    if (form.password && form.password !== form.confirmar_password) {
      setMensaje({ tipo: 'error', texto: 'Las contraseñas no coinciden' });
      return;
    }

    playSaveSound();
    setLoading(true);
    setMensaje(null);

    try {
      const formData = new FormData();
      formData.append('nombre', form.nombre);
      formData.append('apellido_paterno', form.apellido_paterno);
      formData.append('apellido_materno', form.apellido_materno);
      formData.append('email', form.email);
      formData.append('telefono', form.telefono);

      if (form.password) {
        formData.append('password', form.password);
      }

      if (fotoFile) {
        formData.append('foto_perfil', fotoFile);
      }

      const res = await updatePerfil(formData);

      // Actualizar localStorage
      const userLocal = JSON.parse(localStorage.getItem('usuario') || '{}');
      const updated = { ...userLocal, ...res.data.usuario };
      localStorage.setItem('usuario', JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent('perfil-actualizado'));

      setUser(res.data.usuario);
      setFotoFile(null);
      setForm(prev => ({ ...prev, password: '', confirmar_password: '' }));
      setMensaje({ tipo: 'exito', texto: 'Perfil actualizado correctamente' });

    } catch (error) {
      setMensaje({ tipo: 'error', texto: 'Error al actualizar el perfil' });
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      
      <div className="bg-white rounded-[2.5rem] p-8 md:p-10 shadow-sm">
        
        {/* Encabezado */}
        <div className="flex flex-col items-center text-center mb-10 pb-8 border-b border-gray-100">
          <div className="relative mb-4 group">
            <div
              onClick={() => fileInputRef.current.click()}
              className="w-24 h-24 text-4xl flex items-center justify-center rounded-full bg-[#1e3a6e] text-white font-semibold shadow-xl border-4 border-white ring-2 ring-gray-100 cursor-pointer overflow-hidden"
            >
              {fotoPreview ? (
                <img src={fotoPreview} alt="foto" className="w-full h-full object-cover" />
              ) : (
                getInicialNombre(user?.nombre)
              )}
            </div>
            <button
              onClick={() => fileInputRef.current.click()}
              className="absolute bottom-0 right-0 bg-white p-2 rounded-full shadow-lg border border-gray-100 text-gray-500 hover:text-[#1e3a6e] transition-all group-hover:scale-110"
            >
              <Camera size={16} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFotoChange}
            />
          </div>

          <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-1">Tu perfil</p>
          <h2 className="text-2xl font-semibold text-gray-800 leading-tight">
            {user?.nombre} {user?.apellido_paterno}
          </h2>
          <span className="inline-block mt-2 text-[10px] bg-blue-100 text-blue-700 px-4 py-1.5 rounded-full font-bold uppercase tracking-widest">
            Residente
          </span>
        </div>

        <SoundPreferenceToggle />

        {/* Mensaje */}
        {mensaje && (
          <div className={`mb-6 px-5 py-3 rounded-2xl text-sm font-medium ${mensaje.tipo === 'exito' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
            {mensaje.texto}
          </div>
        )}

        {/* Formulario */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">

          <InputBlock icon={User} label="Nombre" name="nombre" value={form.nombre} onChange={handleChange} />
          <InputBlock icon={User} label="Apellido Paterno" name="apellido_paterno" value={form.apellido_paterno} onChange={handleChange} />
          <InputBlock icon={User} label="Apellido Materno" name="apellido_materno" value={form.apellido_materno} onChange={handleChange} />
          <InputBlock icon={Mail} label="Correo electrónico" name="email" value={form.email} onChange={handleChange} type="email" />
          <InputBlock icon={Phone} label="Teléfono" name="telefono" value={form.telefono} onChange={handleChange} />

          <div className="bg-gray-50/50 rounded-2xl p-5 border border-gray-100/70">
            <div className="flex items-center gap-2.5 mb-2">
              <MapPin className="w-4 h-4 text-[#1e3a6e]/70" />
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">Ubicación / Lote</p>
            </div>
            <p className="font-semibold text-gray-800 text-sm pl-0.5">
              {fraccionamiento?.nombre || 'Palmeras'}, Lote #{user?.lote || '—'}
            </p>
          </div>

        </div>

        {/* Cambiar contraseña */}
        <div className="mt-8 pt-8 border-t border-gray-100">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Cambiar contraseña (opcional)</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            <InputBlock icon={KeyRound} label="Nueva contraseña" name="password" value={form.password} onChange={handleChange} type="password" placeholder="Mínimo 8 caracteres" />
            <InputBlock icon={KeyRound} label="Confirmar contraseña" name="confirmar_password" value={form.confirmar_password} onChange={handleChange} type="password" placeholder="Repite la contraseña" />
          </div>
        </div>

        {/* Botón */}
        <div className="flex flex-col sm:flex-row gap-4 pt-10 mt-10 border-t border-gray-100">
          <button
            onClick={handleSave}
            disabled={loading}
            className="flex-1 bg-[#1e3a6e] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#163266] active:scale-95 transition-all shadow-lg shadow-blue-100 disabled:opacity-60"
          >
            <Save size={18} />
            {loading ? 'Guardando...' : 'Actualizar datos'}
          </button>
        </div>

      </div>

      {/* Info Card */}
      <div className="px-6 py-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-center gap-4">
        <div className="bg-[#1e3a6e] p-2 rounded-full shrink-0 flex items-center justify-center">
          <User size={16} className="text-white" />
        </div>
        <p className="text-[11px] text-gray-600 leading-snug">
          Para modificar los datos de tu lote o fraccionamiento, por favor contacta directamente a la <strong>Administración</strong> desde la sección de contacto.
        </p>
      </div>

    </div>
  );
};

const InputBlock = ({ icon, label, name, value, onChange, type = 'text', placeholder }) => (
  <div className="bg-gray-50/50 rounded-2xl p-5 border border-gray-100/70">
    <div className="flex items-center gap-2.5 mb-2">
      {React.createElement(icon, { className: "w-4 h-4 text-[#1e3a6e]/70" })}
      <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">{label}</p>
    </div>
    <input
      name={name}
      value={value}
      onChange={onChange}
      type={type}
      placeholder={placeholder}
      className="w-full bg-transparent outline-none font-semibold text-gray-800 text-sm placeholder-gray-300"
    />
  </div>
);

export default PerfilResidente;
