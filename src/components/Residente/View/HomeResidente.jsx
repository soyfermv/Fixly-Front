import { useOutletContext } from "react-router-dom";
import { useState } from "react";
import { Plus, DollarSign, MessageCircle, ArrowUpRight, ShieldAlert } from "lucide-react";
import portadaResi from "../../../assets/portada-residentes/portadaResi.png";
import imagenDefaultFraccionamiento from "../../../assets/imagen-default/imagen-default-fraccionamiento.png";
import { usePlan } from "../../../context/PlanContext";
import NuevoReporteModal from "./Reportes/NuevoReporteModal";
import RealizarPagoModal from "./Pagos/RealizarPagoModal";
import BotonPanicoModal from "./BotonPanico/BotonPanicoModal";
import ContactoModal from "./Contacto/ContactoModal";

const HomeResidente = () => {
  const { user, fraccionamiento, lote } = useOutletContext();
  const { hasFeature } = usePlan();

  const [showPanico, setShowPanico] = useState(false);
  const [isReporteModalOpen, setIsReporteModalOpen] = useState(false);
  const [isPagoModalOpen, setIsPagoModalOpen] = useState(false);
  const [isContactoModalOpen, setIsContactoModalOpen] = useState(false); // <-- Nuevo estado

  // Solo se muestra la imagen personalizada del fraccionamiento si el plan
  // tiene la feature "imagen_personalizada" (Plan Pro). Si no, siempre se
  // muestra la imagen default, sin importar lo que traiga fraccionamiento.imagen.
  const tieneImagenPersonalizada = hasFeature("imagen_personalizada");
  const imagenMostrar = tieneImagenPersonalizada
    ? (fraccionamiento?.imagen || imagenDefaultFraccionamiento)
    : imagenDefaultFraccionamiento;

  const actions = [
    { title: "Botón de pánico", subtitle: "Emergencias 24/7", icon: ShieldAlert, color: "bg-[#E53E3E]", shadow: "shadow-red-200", action: () => setShowPanico(true) },
    { title: "Nuevo reporte", subtitle: "Gestión de fallas", icon: Plus, color: "bg-[#1A56DB]", shadow: "shadow-blue-200", action: () => setIsReporteModalOpen(true) },
    { title: "Realizar pago", subtitle: "Cuotas y servicios", icon: DollarSign, color: "bg-[#1E8449]", shadow: "shadow-green-200", action: () => setIsPagoModalOpen(true) },
    { title: "Contacto", subtitle: "Atención admin", icon: MessageCircle, color: "bg-[#17A589]", shadow: "shadow-teal-200", action: () => setIsContactoModalOpen(true) } // <-- Acción vinculada
  ];

  return (
    <div className="w-full animate-in fade-in duration-700">
      {/* Hero Section */}
      <div className={`relative w-full rounded-[2.5rem] overflow-hidden mb-8 h-[350px] shadow-2xl group ${!tieneImagenPersonalizada ? "bg-gradient-to-br from-slate-700 to-slate-900" : ""}`}>
        <img
          src={imagenMostrar}
          className={
            tieneImagenPersonalizada
              ? "absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
              : "absolute inset-0 w-full h-full object-contain p-10 opacity-90"
          }
          alt="img"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/30 to-transparent" />
        <div className="absolute bottom-0 left-0 p-8 md:p-12 w-full flex justify-between items-end">
          <div className="max-w-2xl">
            <h1 className="text-white text-4xl md:text-5xl font-black mb-2">{fraccionamiento?.nombre || "Cargando..."}</h1>
            <p className="text-white/70 text-lg font-medium">Hola, <span className="text-white">{user?.nombre || "Residente"}</span></p>
          </div>
        </div>
      </div>

      {/* Grid de Acciones */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {actions.map((btn, idx) => (
          <button 
            key={idx} 
            onClick={btn.action} 
            className={`group relative flex flex-col items-start p-8 rounded-[2rem] transition-all duration-300 hover:-translate-y-2 ${btn.color} text-white shadow-xl ${btn.shadow}`}
          >
            <ArrowUpRight className="absolute top-6 right-6 w-5 h-5 opacity-0 group-hover:opacity-40 transition-opacity" />
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-white/20 mb-6"><btn.icon size={28} strokeWidth={2.5} /></div>
            <div className="text-left">
              <h3 className="font-black text-xl leading-none mb-1">{btn.title}</h3>
              <p className="text-white/60 text-xs font-medium uppercase">{btn.subtitle}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Modales */}
      <NuevoReporteModal
        isOpen={isReporteModalOpen}
        onClose={() => setIsReporteModalOpen(false)}
        onSubmit={() => setIsReporteModalOpen(false)}
        user={user}
        lote={lote}
        fraccionamiento={fraccionamiento}
      />

      <RealizarPagoModal
        isOpen={isPagoModalOpen}
        onClose={() => setIsPagoModalOpen(false)}
        onSubmit={() => setIsPagoModalOpen(false)}
        user={user}
        lote={lote}
        fraccionamiento={fraccionamiento}
      />

      <BotonPanicoModal
        isOpen={showPanico}
        onClose={() => setShowPanico(false)}
        user={user}
        lote={lote}
        fraccionamiento={fraccionamiento}
      />

      <ContactoModal
        isOpen={isContactoModalOpen}
        onClose={() => setIsContactoModalOpen(false)}
        user={user}
        fraccionamiento={fraccionamiento}
      />
    </div>
  );
};

export default HomeResidente;
