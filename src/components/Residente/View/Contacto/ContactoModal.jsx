import React from "react";
import { X, Phone, MessageCircle, ShieldCheck, Building2 } from "lucide-react";

const ContactoModal = ({ isOpen, onClose, fraccionamiento }) => {
  if (!isOpen) return null;

  const telefono = String(fraccionamiento?.telefono_contacto || '').trim();
  const contactos = [
    {
      nombre: "Administración",
      subtitulo: "Envía un mensaje por WhatsApp o llama directamente.",
      tel: telefono,
      icon: Building2,
      color: "bg-blue-100 text-blue-600",
      ws: true
    },
    // {
    //   nombre: "Caseta de Vigilancia",
    //   subtitulo: "Atención 24/7",
    //   tel: "9997654321",
    //   icon: ShieldCheck,
    //   color: "bg-teal-100 text-teal-600",
    //   ws: false
    // }
  ];

  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      {/* Se cambió max-w-xs a max-w-md para igualar a los demás modales */}
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
        
        {/* Header - Color Contacto */}
        <div className="bg-[#17A589] p-7 text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-xl">
              <Phone size={20} />
            </div>
            <h3 className="font-bold text-lg">Contacto Directo</h3>
          </div>
          <button onClick={onClose} className="hover:bg-white/10 p-2 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-8 space-y-5">
          {contactos.map((contacto, idx) => (
            <div key={idx} className="bg-gray-50 rounded-[2rem] p-6 border border-gray-100">
              <div className="flex items-center gap-5 mb-5">
                <div className={`p-4 rounded-2xl ${contacto.color}`}>
                  <contacto.icon size={28} />
                </div>
                <div>
                  <p className="font-extrabold text-gray-800 text-base">{contacto.nombre}</p>
                  <p className="text-xs text-gray-400 font-semibold uppercase tracking-widest mt-0.5">
                    {contacto.subtitulo}
                  </p>
                </div>
              </div>

              {telefono ? <div className="flex gap-3">
                <a
                  href={`tel:${contacto.tel}`}
                  className="flex-1 bg-white border-2 border-gray-100 py-4 rounded-2xl flex items-center justify-center gap-2 text-gray-700 hover:bg-gray-50 hover:border-[#17A589]/20 transition-all active:scale-95 shadow-sm"
                >
                  <Phone size={18} className="text-[#17A589]" />
                  <span className="text-sm font-bold">Llamar</span>
                </a>

                {contacto.ws && (
                  <a
                    href={`https://wa.me/${contacto.tel}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 bg-[#25D366] text-white py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-[#1ebd59] transition-all active:scale-95 shadow-lg shadow-green-200"
                  >
                    <MessageCircle size={18} />
                    <span className="text-sm font-bold">WhatsApp</span>
                  </a>
                )}
              </div> : (
                <p className="text-sm text-gray-600">El administrador aún no ha registrado un teléfono de contacto. Solicítalo directamente a la administración de tu fraccionamiento.</p>
              )}
            </div>
          ))}

          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 flex items-center gap-3">
             <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
             <p className="text-[11px] text-amber-800 font-medium leading-tight">
               Para emergencias médicas o de fuego, puedes llamar al <strong>911</strong> inmediatamente.
             </p>
          </div>
          
          <button
            onClick={onClose}
            className="w-full py-2 text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors mt-2"
          >
            Cerrar contacto
          </button>
        </div>
      </div>
    </div>
  );
};

export default ContactoModal;
