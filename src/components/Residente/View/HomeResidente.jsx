import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { AlertCircle, Plus, DollarSign, Hash } from "lucide-react";
import portadaResi from "../../../assets/portada-residentes/portadaResi.png";
import NuevoReporteModal from "./Reportes/NuevoReporteModal";
import RealizarPagoModal from "./Pagos/RealizarPagoModal";
import ContactoModal from "./Contacto/ContactoModal";

const HomeResidente = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [fraccionamiento, setFraccionamiento] = useState(null);
  const [showPanico, setShowPanico] = useState(false);
  const [panicoCargando, setPanicoCargando] = useState(false);
  const [isReporteModalOpen, setIsReporteModalOpen] = useState(false);
  const [isPagoModalOpen, setIsPagoModalOpen] = useState(false);
  const [isContactoOpen, setIsContactoOpen] = useState(false);

  useEffect(() => {
    const u = localStorage.getItem("usuario");
    const f = localStorage.getItem("fraccionamiento");
    if (u) setUser(JSON.parse(u));
    if (f) setFraccionamiento(JSON.parse(f));
  }, []);

  const confirmarPanico = async () => {
    setPanicoCargando(true);
    // Simulación de envío
    setTimeout(() => {
      setPanicoCargando(false);
      setShowPanico(false);
      alert("Alerta de pánico enviada a seguridad");
    }, 2000);
  };

  return (
    <div className="w-full relative">
      {/* Hero */}
      <div className="relative w-full rounded-3xl overflow-hidden mb-6 h-[320px]">
        <img
          src={fraccionamiento?.imagen || portadaResi}
          alt="fraccionamiento"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 p-7">
          <p className="text-white/80 text-base">Bienvenido, {user?.nombre || "usuario"}.</p>
          <p className="text-white/60 text-sm mb-1">Fraccionamiento</p>
          <h1 className="text-white text-4xl font-bold leading-tight capitalize">
            {fraccionamiento?.nombre || "Palmeras"}
          </h1>
        </div>
      </div>

      {/* Grid 2x2 botones */}
      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={() => setShowPanico(true)}
          className="flex flex-col items-center justify-center gap-4 rounded-2xl py-12 transition-all active:scale-95 hover:brightness-110 bg-[#E53E3E] text-white"
        >
          <div className="w-16 h-16 rounded-full flex items-center justify-center bg-white/20">
            <AlertCircle size={32} strokeWidth={2} />
          </div>
          <span className="font-bold text-base">Botón de pánico</span>
        </button>

        <button
          onClick={() => setIsReporteModalOpen(true)}
          className="flex flex-col items-center justify-center gap-4 rounded-2xl py-12 transition-all active:scale-95 hover:brightness-110 bg-[#1A56DB] text-white"
        >
          <div className="w-16 h-16 rounded-full flex items-center justify-center bg-white/20">
            <Plus size={32} strokeWidth={2.5} />
          </div>
          <span className="font-bold text-base">Nuevo reporte</span>
        </button>

        <button
          onClick={() => setIsPagoModalOpen(true)}
          className="flex flex-col items-center justify-center gap-4 rounded-2xl py-12 transition-all active:scale-95 hover:brightness-110 bg-[#1E8449] text-white"
        >
          <div className="w-16 h-16 rounded-full flex items-center justify-center bg-white/20">
            <DollarSign size={32} strokeWidth={2} />
          </div>
          <span className="font-bold text-base">Realizar pago</span>
        </button>

        <button
          onClick={() => setIsContactoOpen(true)}
          className="flex flex-col items-center justify-center gap-4 rounded-2xl py-12 transition-all active:scale-95 hover:brightness-110 bg-[#17A589] text-white"
        >
          <div className="w-16 h-16 rounded-full flex items-center justify-center bg-white/20">
            <Hash size={32} strokeWidth={2} />
          </div>
          <span className="font-bold text-base">Contacto</span>
        </button>
      </div>

      {/* --- MODALES --- */}

      {/* 1. Modal de Nuevo Reporte (Z-index 100) */}
      <NuevoReporteModal 
        isOpen={isReporteModalOpen} 
        onClose={() => setIsReporteModalOpen(false)} 
        onSubmit={(d) => console.log(d)} 
      />

      <RealizarPagoModal 
        isOpen={isPagoModalOpen} 
        onClose={() => setIsPagoModalOpen(false)} 
        onSubmit={(datos) => console.log("Procesando pago:", datos)} 
      />

      <ContactoModal 
        isOpen={isContactoOpen} 
        onClose={() => setIsContactoOpen(false)} 
      />

      {/* 2. Modal de Pánico (Z-index 110 para que esté por encima de TODO) */}
      {showPanico && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-[2.5rem] p-8 w-full max-w-xs shadow-2xl text-center animate-in fade-in zoom-in duration-300">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle size={32} className="text-red-600" />
            </div>
            <h3 className="text-gray-900 font-bold text-lg mb-2">¿Confirmar alerta?</h3>
            <p className="text-gray-500 text-sm mb-6 leading-relaxed">
              Se enviará una notificación inmediata a la vigilancia del fraccionamiento.
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={confirmarPanico}
                disabled={panicoCargando}
                className="w-full py-4 bg-red-600 text-white rounded-2xl font-bold hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {panicoCargando ? "Enviando..." : "Sí, enviar alerta"}
              </button>
              <button
                onClick={() => setShowPanico(false)}
                className="w-full py-4 bg-gray-100 text-gray-700 rounded-2xl font-bold hover:bg-gray-200 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomeResidente;