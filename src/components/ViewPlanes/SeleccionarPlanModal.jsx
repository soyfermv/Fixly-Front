import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { getPlanes, updateFraccionamiento } from "../../services/authServiceTemp";

const features = {
  1: ["Hasta 10 lotes", "Hasta 25 usuarios", "Reportes básicos", "Soporte por correo"],
  2: ["Hasta 50 lotes", "Hasta 500 usuarios", "Reportes avanzados", "Soporte prioritario"],
  3: ["Lotes ilimitados", "Usuarios ilimitados", "Reportes completos", "Soporte 24/7"],
};
const precios  = { 1: "Gratis", 2: "$1,000", 3: "$2,000" };
const periodos = { 1: "",       2: "/mes",   3: "/mes"   };
const badges   = {
  1: { bg: "#f1efe8", color: "#5f5e5a", label: "Básico"    },
  2: { bg: "#e6f1fb", color: "#185fa5", label: "Estándar"  },
  3: { bg: "#faeeda", color: "#854f0b", label: "Premium"   },
};

const SeleccionarPlanModal = ({ isOpen, onClose, onPlanActualizado }) => {
  const [planes, setPlanes] = useState([]);
  const [planSeleccionado, setPlanSeleccionado] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    getPlanes()
      .then(res => setPlanes(res.data))
      .catch(err => console.error(err));

    const fracc = JSON.parse(localStorage.getItem("fraccionamiento") || "{}");
    if (fracc?.id_plan) setPlanSeleccionado(fracc.id_plan);
  }, [isOpen]);

  const handleConfirmar = async () => {
    if (!planSeleccionado) return;
    setLoading(true);
    setMensaje("");
    try {
      await updateFraccionamiento({ id_plan: planSeleccionado });
      const fraccionamientoActual = JSON.parse(localStorage.getItem("fraccionamiento") || "{}");
      localStorage.setItem("fraccionamiento", JSON.stringify({
        ...fraccionamientoActual,
        id_plan: planSeleccionado
      }));
      if (onPlanActualizado) onPlanActualizado(planSeleccionado);
      setMensaje("¡Plan actualizado correctamente!");
      setTimeout(() => { setMensaje(""); onClose(); }, 1500);
    } catch (err) {
      setMensaje("Error al actualizar el plan");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-4xl bg-gradient-to-br from-[#1f2c3a] to-[#0f1a25] rounded-3xl p-8 shadow-2xl z-10 max-h-[90vh] overflow-y-auto">

        <button onClick={onClose} className="absolute top-5 right-5 text-white/40 hover:text-white transition">
          <X size={20} />
        </button>

        {/* Header */}
        <div className="text-center mb-8">
          <span className="text-xs font-semibold tracking-widest text-blue-400 uppercase mb-2 block">
            Planes y precios
          </span>
          <h2 className="text-3xl font-bold text-white mb-2">Elige el plan ideal</h2>
          <p className="text-gray-400 text-sm">Sin contratos, sin sorpresas.</p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {planes.map(plan => {
            const isSelected = planSeleccionado === plan.id;
            const badge = badges[plan.id] || { bg: "#f1efe8", color: "#5f5e5a" };
            const featureList = features[plan.id] || [];
            const isPopular = plan.id === 2;

            return (
              <div
                key={plan.id}
                onClick={() => setPlanSeleccionado(plan.id)}
                className="relative flex flex-col rounded-2xl p-5 cursor-pointer transition-all duration-300"
                style={{
                  background: isSelected ? "#1632A6" : "rgba(255,255,255,0.05)",
                  border: isSelected ? "2px solid #4f6bff" : isPopular ? "1px solid rgba(255,255,255,0.2)" : "1px solid rgba(255,255,255,0.08)",
                  transform: isSelected ? "translateY(-6px) scale(1.02)" : "none",
                  backdropFilter: "blur(10px)",
                }}
              >
                {isPopular && !isSelected && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-blue-500 text-white text-xs font-semibold px-4 py-1 rounded-full">
                      Más popular
                    </span>
                  </div>
                )}

                <div className="mb-3">
                  <span className="text-xs font-semibold px-3 py-1 rounded-full"
                    style={{
                      background: isSelected ? "rgba(255,255,255,0.2)" : badge.bg,
                      color: isSelected ? "white" : badge.color,
                    }}>
                    {badge.label}
                  </span>
                </div>

                <div className="mb-1 flex items-end gap-1">
                  <span className="text-3xl font-bold text-white">{precios[plan.id]}</span>
                  {periodos[plan.id] && (
                    <span className={`text-sm mb-1 ${isSelected ? "text-blue-200" : "text-gray-400"}`}>
                      {periodos[plan.id]}
                    </span>
                  )}
                </div>

                <p className={`text-xs mb-4 ${isSelected ? "text-blue-100" : "text-gray-400"}`}>
                  {plan.descripcion}
                </p>

                <div className={`border-t mb-3 ${isSelected ? "border-blue-400/40" : "border-white/10"}`} />

                <div className="flex flex-col gap-2 flex-1">
                  {featureList.map((feat, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0"
                        style={{ background: isSelected ? "rgba(255,255,255,0.2)" : "#e6f1fb" }}>
                        <svg width="10" height="10" viewBox="0 0 10 10">
                          <path d="M2 5l2.5 2.5L8 3" stroke={isSelected ? "white" : "#1632A6"} strokeWidth="1.5" fill="none" strokeLinecap="round" />
                        </svg>
                      </div>
                      <span className={`text-xs ${isSelected ? "text-blue-100" : "text-gray-300"}`}>{feat}</span>
                    </div>
                  ))}
                </div>

                <button
                  className="w-full mt-5 py-2 rounded-xl text-sm font-semibold transition-all"
                  style={isSelected
                    ? { background: "white", color: "#1632A6" }
                    : { background: "transparent", color: "white", border: "1px solid rgba(255,255,255,0.3)" }
                  }
                >
                  {isSelected ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg width="14" height="14" viewBox="0 0 14 14">
                        <path d="M2 7l3.5 3.5L12 3" stroke="#1632A6" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      Seleccionado
                    </span>
                  ) : "Seleccionar plan"}
                </button>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex flex-col items-center gap-3">
          {mensaje && (
            <p className={`text-sm font-medium ${mensaje.includes("Error") ? "text-red-400" : "text-green-400"}`}>
              {mensaje}
            </p>
          )}
          <button
            onClick={handleConfirmar}
            disabled={!planSeleccionado || loading}
            className="px-10 py-3 rounded-full text-sm font-semibold transition-all"
            style={{
              background: planSeleccionado ? "white" : "rgba(255,255,255,0.1)",
              color: planSeleccionado ? "#1632A6" : "rgba(255,255,255,0.3)",
              cursor: planSeleccionado ? "pointer" : "not-allowed",
            }}
          >
            {loading ? "Guardando..." : "Confirmar plan →"}
          </button>
          <p className="text-xs text-gray-500">Puedes cambiar tu plan en cualquier momento.</p>
        </div>
      </div>
    </div>
  );
};

export default SeleccionarPlanModal;