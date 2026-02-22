import React from "react";
import { X } from "lucide-react";
import IconPerfil from "../assets/Carpeta-icons/perfil_imagen.png";

const PerfilModal = ({ isOpen, onClose, nombre = "Juan Pérez", correo = "juan.perez@ejemplo.com", onLogout }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl p-6 md:p-8 relative w-[90%] max-w-sm shadow-2xl">

        {/* Botón cerrar */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 transition"
        >
          <X size={20} />
        </button>

        {/* Contenido */}
        <div className="flex flex-col items-center gap-4">
          <img src={IconPerfil} alt="avatar" className="w-16 h-16 rounded-full" />
          <h3 className="text-xl font-bold text-gray-800">{nombre}</h3>
          <p className="text-gray-500 text-sm">{correo}</p>

          <button
            onClick={() => {
              if (onLogout) onLogout();
              onClose();
            }}
            className="w-full bg-red-500 hover:bg-red-600 text-white py-2 rounded-full font-semibold transition-all mt-4"
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </div>
  );
};

export default PerfilModal;