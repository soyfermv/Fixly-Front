import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { AlertCircle, Plus, DollarSign, Hash } from "lucide-react";
import portadaResi from "../../../assets/portada-residentes/portadaResi.png";

const HomeResidente = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [fraccionamiento, setFraccionamiento] = useState(null);
  const [showPanico, setShowPanico] = useState(false);
  const [panicoCargando, setPanicoCargando] = useState(false);

  useEffect(() => {
    const u = localStorage.getItem("usuario");
    const f = localStorage.getItem("fraccionamiento");
    if (u) setUser(JSON.parse(u));
    if (f) setFraccionamiento(JSON.parse(f));
  }, []);

  const confirmarPanico = async () => {
    setPanicoCargando(true);
    setTimeout(() => {
      setPanicoCargando(false);
      setShowPanico(false);
    }, 2000);
  };

  return (
    <div className="w-full">

      {/* Hero */}
      <div
        className="relative w-full rounded-3xl overflow-hidden mb-6"
        style={{ height: 320 }}
      >
        <img
          src={fraccionamiento?.imagen || portadaResi}
          alt="fraccionamiento"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 p-7">
          <p className="text-white/80 text-base">
            Bienvenido, {user?.nombre || "usuario"}.
          </p>
          <p className="text-white/60 text-sm mb-1">Fraccionamiento</p>
          <h1 className="text-white text-4xl font-bold leading-tight capitalize">
            {fraccionamiento?.nombre || "Palmeras"}
          </h1>
        </div>
      </div>

      {/* Grid 2x2 botones */}
      <div className="grid grid-cols-2 gap-4">

        {/* Botón de pánico */}
        <button
          onClick={() => setShowPanico(true)}
          className="flex flex-col items-center justify-center gap-4 rounded-2xl py-12 transition-all active:scale-95 hover:brightness-110"
          style={{ background: "#E53E3E" }}
        >
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{ background: "rgba(255,255,255,0.25)" }}
          >
            <AlertCircle size={32} strokeWidth={2} color="white" />
          </div>
          <span className="text-white font-bold text-base">Botón de pánico</span>
        </button>

        {/* Nuevo reporte */}
        <button
          onClick={() => navigate("/residente/reportes")}
          className="flex flex-col items-center justify-center gap-4 rounded-2xl py-12 transition-all active:scale-95 hover:brightness-110"
          style={{ background: "#1A56DB" }}
        >
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{ background: "rgba(255,255,255,0.25)" }}
          >
            <Plus size={32} strokeWidth={2.5} color="white" />
          </div>
          <span className="text-white font-bold text-base">Nuevo reporte</span>
        </button>

        {/* Realizar pago */}
        <button
          onClick={() => navigate("/residente/pagos")}
          className="flex flex-col items-center justify-center gap-4 rounded-2xl py-12 transition-all active:scale-95 hover:brightness-110"
          style={{ background: "#1E8449" }}
        >
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{ background: "rgba(255,255,255,0.25)" }}
          >
            <DollarSign size={32} strokeWidth={2} color="white" />
          </div>
          <span className="text-white font-bold text-base">Realizar pago</span>
        </button>

        {/* Contacto */}
        <button
          className="flex flex-col items-center justify-center gap-4 rounded-2xl py-12 transition-all active:scale-95 hover:brightness-110"
          style={{ background: "#17A589" }}
        >
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{ background: "rgba(255,255,255,0.25)" }}
          >
            <Hash size={32} strokeWidth={2} color="white" />
          </div>
          <span className="text-white font-bold text-base">Contacto</span>
        </button>

      </div>

      {/* Modal pánico */}
      {showPanico && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ background: "rgba(0,0,0,0.5)" }}
        >
          <div className="bg-white rounded-3xl p-8 w-full max-w-xs shadow-2xl text-center">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ background: "#FEE2E2" }}
            >
              <AlertCircle size={28} color="#E53E3E" />
            </div>
            <p className="text-gray-800 font-semibold text-base mb-6 leading-snug">
              ¿Estás seguro de realizar esta alerta de pánico?
            </p>
            <div className="flex gap-3">
              <button
                onClick={confirmarPanico}
                disabled={panicoCargando}
                className="flex-1 py-3 rounded-xl text-white font-semibold text-sm transition"
                style={{ background: "#1A56DB" }}
              >
                {panicoCargando ? "Enviando..." : "Realizar"}
              </button>
              <button
                onClick={() => setShowPanico(false)}
                className="flex-1 py-3 rounded-xl font-semibold text-sm border border-gray-300 text-gray-700 hover:bg-gray-50 transition"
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