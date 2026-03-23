import React, { useState, useEffect } from "react";
import { User, Mail, Phone, MapPin, KeyRound, Save, Camera } from "lucide-react";
import { getInicialNombre } from "../../../../helpers/helpers";

const PerfilResidente = () => {
  const [user, setUser] = useState(null);
  const [fraccionamiento, setFraccionamiento] = useState(null);

  // Cargar datos reales al montar el componente
  useEffect(() => {
    const u = localStorage.getItem("usuario");
    const f = localStorage.getItem("fraccionamiento");
    if (u) setUser(JSON.parse(u));
    if (f) setFraccionamiento(JSON.parse(f));
  }, []);

  return (
    <div className="flex flex-col gap-6">
      
      {/* Tarjeta Principal de Perfil */}
      <div className="bg-white rounded-[2.5rem] p-8 md:p-10 shadow-sm">
        
        {/* Encabezado con Foto y Nombre (Mismo estilo que el mockup) */}
        <div className="flex flex-col items-center text-center mb-10 pb-8 border-b border-gray-100">
          <div className="relative mb-4 group">
            {/* Círculo de Iniciales (Avatar) */}
            <div className="w-24 h-24 text-4xl flex items-center justify-center rounded-full bg-[#1e3a6e] text-white font-semibold shadow-xl border-4 border-white ring-2 ring-gray-100">
              {getInicialNombre(user?.nombre)}
            </div>
            
            {/* Botón flotante para cambiar foto (Opcional, pero se ve pro) */}
            <button className="absolute bottom-0 right-0 bg-white p-2 rounded-full shadow-lg border border-gray-100 text-gray-500 hover:text-[#1e3a6e] transition-all group-hover:scale-110">
                <Camera size={16} />
            </button>
          </div>

          <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-1">Tu perfil</p>
          <h2 className="text-2xl font-semibold text-gray-800 leading-tight">
            {user?.nombre} {user?.apellido_paterno}
          </h2>
          
          <span className="inline-block mt-2 text-[10px] bg-blue-100 text-blue-700 px-4 py-1.5 rounded-full font-bold uppercase tracking-widest">
            Residente
          </span>
        </div>

        {/* Datos Personales (Bloques Limpios) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
          
          <DataBlock 
            icon={User} 
            label="Nombre completo" 
            value={`${user?.nombre} ${user?.apellido_paterno} ${user?.apellido_materno || ''}`}
          />

          <DataBlock 
            icon={Mail} 
            label="Correo electrónico" 
            value={user?.email}
          />

          <DataBlock 
            icon={Phone} 
            label="Teléfono de contacto" 
            value={user?.telefono || "No registrado"}
          />

          <DataBlock 
            icon={MapPin} 
            label="Ubicación / Lote" 
            value={`${fraccionamiento?.nombre || 'Palmeras'}, Lote #${user?.lote || '123'}`}
          />

        </div>

        {/* Acciones del Perfil (Siguiendo el estilo de los modales) */}
        <div className="flex flex-col sm:flex-row gap-4 pt-10 mt-10 border-t border-gray-100">
          <button className="flex-1 bg-[#1e3a6e] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#163266] active:scale-95 transition-all shadow-lg shadow-blue-100">
            <Save size={18} />
            Actualizar datos
          </button>
          
          <button className="flex-1 bg-white border-2 border-gray-100 text-gray-700 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-gray-50 active:scale-95 transition-all">
            <KeyRound size={18} className="text-[#1e3a6e]" />
            Cambiar contraseña
          </button>
        </div>

      </div>

      {/* Info Card - Estado de Cuenta Rápido */}
      <div className="px-6 py-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-center gap-4">
        {/* Icono centrado verticalmente y con tamaño fijo */}
        <div className="bg-[#1e3a6e] p-2 rounded-full shrink-0 flex items-center justify-center">
            <User size={16} className="text-white" /> 
        </div>
        
        {/* Texto alineado al centro del contenedor */}
        <p className="text-[11px] text-gray-600 leading-snug">
          Para modificar los datos de tu lote o fraccionamiento, por favor contacta directamente a la <strong>Administración</strong> desde la sección de contacto.
        </p>
      </div>

    </div>
  );
};

// Pequeño componente helper para renderizar los bloques de datos
const DataBlock = ({ icon: Icon, label, value }) => (
  <div className="bg-gray-50/50 rounded-2xl p-5 border border-gray-100/70">
    <div className="flex items-center gap-2.5 mb-2">
      <Icon className="w-4 h-4 text-[#1e3a6e]/70" />
      <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">
        {label}
      </p>
    </div>
    <p className="font-semibold text-gray-800 text-sm pl-0.5">{value || "—"}</p>
  </div>
);

export default PerfilResidente;