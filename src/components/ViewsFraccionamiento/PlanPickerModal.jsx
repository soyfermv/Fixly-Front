import { useState, useRef, useEffect } from "react";
import { X, MapPin, SkipForward } from "lucide-react";
import { showMessage } from '../../Utils/systemMessages';
import { getFraccionamiento, updateLoteCoordenadas,getLotes } from "../../services/authServiceTemp";

// ─── MAIN ────────────────────────────────────────────────────
export default function PlanoPickerModal({ isOpen, lote, onClose, onSaved }) {
    const [planoUrl, setPlanoUrl] = useState(null);
    const [loadingPlano, setLoadingPlano] = useState(true);
    const [sinPlano, setSinPlano] = useState(false);
    const [pin, setPin] = useState(null); // { x, y } en %
    const [saving, setSaving] = useState(false);
    const imgRef = useRef(null);
    const [lotesExistentes, setLotesExistentes] = useState([]);


    useEffect(() => {
    if (!isOpen) return;
    setPin(null);
    setLoadingPlano(true);
    setSinPlano(false);
    setLotesExistentes([]);

    Promise.all([getFraccionamiento(), getLotes()])
    .then(([fracRes, lotesRes]) => {
      const imagen = fracRes.data.plano_imagen;
      
      if (imagen) {
          //  Si ya empieza con http (Cloudinary), úsala directa. Si no, concatena el storage local.
          const urlFinal = imagen.startsWith('http') 
              ? imagen 
              : `${import.meta.env.VITE_API_URL}/storage/${imagen}`;
              
          setPlanoUrl(urlFinal);
      } else {
          setSinPlano(true);
      }
        const conPin = lotesRes.data
            .filter((l) => {
            if (!l.coordenadas) return false;
            const c = typeof l.coordenadas === 'string'
                ? JSON.parse(l.coordenadas)
                : l.coordenadas;
            return c && 'x' in c && 'y' in c && l.id !== lote?.id;
            })
            .map((l) => ({
            ...l,
            coordenadas: typeof l.coordenadas === 'string'
                ? JSON.parse(l.coordenadas)
                : l.coordenadas,
            }));

        setLotesExistentes(conPin);
        })
        .catch(() => setSinPlano(true))
        .finally(() => setLoadingPlano(false));
    }, [isOpen, lote?.id]);

  const handleImageClick = (e) => {
    const rect = imgRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPin({ x: parseFloat(x.toFixed(2)), y: parseFloat(y.toFixed(2)) });
  };

  const handleGuardar = async () => {
    if (!pin) return;
    try {
      setSaving(true);
      await updateLoteCoordenadas(lote.id, JSON.stringify(pin));
      onSaved();
    } catch (error) {
      console.error("Error guardando coordenadas:", error);
      showMessage("No se pudo guardar la ubicación. Intenta de nuevo.", { title: 'Error al guardar', variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[3000] flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-[95%] max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-7 py-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="bg-[#1632A6] text-white p-2 rounded-xl">
              <MapPin size={18} />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                Ubicar en el plano
              </p>
              <p className="text-[16px] font-black text-slate-800">
                Lote {lote?.numero} — Manzana {lote?.manzana}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 cursor-pointer border-0 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">

          {/* Cargando */}
          {loadingPlano && (
            <div className="flex items-center justify-center h-64">
              <div className="w-8 h-8 border-2 border-slate-200 border-t-slate-700 rounded-full animate-spin" />
            </div>
          )}

          {/* Sin plano */}
          {!loadingPlano && sinPlano && (
            <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
              <div className="w-16 h-16 rounded-2xl bg-amber-50 flex items-center justify-center text-3xl">
                ⚠️
              </div>
              <div>
                <p className="text-[15px] font-bold text-slate-800">
                  No hay plano registrado
                </p>
                <p className="text-[12px] text-slate-400 mt-1 max-w-xs">
                  Para ubicar el lote en el plano, primero sube la imagen del fraccionamiento desde la sección de Mapeo.
                </p>
              </div>
              <button
                onClick={onClose}
                className="mt-2 px-6 py-2.5 rounded-xl bg-slate-900 text-white text-[13px] font-bold border-0 cursor-pointer hover:bg-slate-700 transition-colors"
              >
                Entendido
              </button>
            </div>
          )}

          {/* Con plano */}
          {!loadingPlano && planoUrl && (
            <div className="flex flex-col gap-4">
              <p className="text-[12px] text-slate-500 text-center">
                Haz clic en el plano para marcar la ubicación del lote.
                {pin && <span className="text-[#1632A6] font-bold"> Pin colocado — puedes moverlo haciendo clic de nuevo.</span>}
              </p>

              {/* Plano con pin */}
              <div
                className="relative w-full rounded-2xl overflow-hidden border border-slate-200 cursor-crosshair select-none"
                onClick={handleImageClick}
              >
                <img
                  ref={imgRef}
                  src={planoUrl}
                  alt="Plano del fraccionamiento"
                  className="w-full h-auto block"
                  draggable={false}
                />
                {/* Pines de referencia — lotes ya mapeados */}
                {lotesExistentes.map((l) => (
                    <div
                    key={l.id}
                    className="absolute -translate-x-1/2 -translate-y-full pointer-events-none"
                    style={{ left: `${l.coordenadas.x}%`, top: `${l.coordenadas.y}%` }}
                    >
                    <div className="w-6 h-6 rounded-full bg-slate-400 border-2 border-white shadow flex items-center justify-center text-white text-[9px] font-black opacity-60">
                        {l.numero}
                    </div>
                    <div
                        className="w-0 h-0 mx-auto opacity-60"
                        style={{
                        borderLeft: "4px solid transparent",
                        borderRight: "4px solid transparent",
                        borderTop: "5px solid #94a3b8",
                        }}
                    />
                    </div>
                ))}

                {/* Pin */}
                {pin && (
                  <div
                    className="absolute -translate-x-1/2 -translate-y-full pointer-events-none"
                    style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                  >
                    <div className="w-8 h-8 rounded-full bg-[#1632A6] border-2 border-white shadow-lg flex items-center justify-center text-white text-[10px] font-black animate-bounce">
                      {lote?.numero}
                    </div>
                    <div
                      className="w-0 h-0 mx-auto"
                      style={{
                        borderLeft: "5px solid transparent",
                        borderRight: "5px solid transparent",
                        borderTop: "6px solid #1632A6",
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer — solo si hay plano */}
        {!loadingPlano && planoUrl && (
          <div className="flex gap-3 px-7 py-5 border-t border-slate-100">
            <button
              onClick={onClose}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-[13px] font-bold cursor-pointer hover:bg-slate-50 transition-colors bg-white"
            >
              <SkipForward size={15} />
              Saltar por ahora
            </button>
            <button
              onClick={handleGuardar}
              disabled={!pin || saving}
              className={`flex-1 py-2.5 rounded-xl text-[13px] font-bold border-0 transition-colors
                ${pin && !saving
                  ? "bg-[#1632A6] text-white cursor-pointer hover:bg-[#1e40af]"
                  : "bg-slate-100 text-slate-400 cursor-not-allowed"
                }`}
            >
              {saving ? "Guardando..." : "Guardar ubicación"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
