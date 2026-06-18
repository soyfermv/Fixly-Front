import { useState } from "react";
import { ShieldAlert, X, AlertTriangle, Phone } from "lucide-react";
import { enviarAlertaPanico } from "../../../../services/authServiceTemp";

export default function BotonPanicoModal({ isOpen, onClose, fraccionamiento }) {
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const telefonoEmergencia = fraccionamiento?.telefono_emergencia;

  const handleConfirmar = async () => {
    try {
      setEnviando(true);
      setError(null);

      // 1. Registrar alerta en la base de datos
      await enviarAlertaPanico();

      // 2. Abrir marcador del celular con el número de emergencia
      if (telefonoEmergencia) {
        window.location.href = `tel:${telefonoEmergencia}`;
      }

      setEnviado(true);
    } catch (err) {
      setError("No se pudo enviar la alerta. Intenta de nuevo.");
    } finally {
      setEnviando(false);
    }
  };

  const handleCerrar = () => {
    setEnviado(false);
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl relative">

        <button
          onClick={handleCerrar}
          className="absolute top-5 right-5 p-2 rounded-full hover:bg-gray-100 text-gray-400"
        >
          <X size={18} />
        </button>

        {enviado ? (
          <div className="flex flex-col items-center text-center gap-4">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
              <ShieldAlert className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-xl font-black text-gray-900">¡Alerta enviada!</h2>
            <p className="text-sm text-gray-500">
              Tu alerta de emergencia fue recibida. El equipo de administración
              fue notificado y estará contigo en breve.
            </p>
            {telefonoEmergencia && (
              <a
                href={`tel:${telefonoEmergencia}`}
                className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-2xl transition-colors"
              >
                <Phone size={18} />
                Llamar de nuevo ({telefonoEmergencia})
              </a>
            )}
            <button
              onClick={handleCerrar}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-2xl transition-colors"
            >
              Cerrar
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center gap-5">
            <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center animate-pulse">
              <ShieldAlert className="w-10 h-10 text-red-600" />
            </div>

            <div>
              <h2 className="text-xl font-black text-gray-900 mb-1">Botón de Pánico</h2>
              <p className="text-sm text-gray-500">
                Al confirmar se enviará una{" "}
                <span className="font-semibold text-red-600">alerta de emergencia</span>{" "}
                al equipo de administración y se realizará una llamada al número de emergencia.
              </p>
            </div>

            {telefonoEmergencia && (
              <div className="w-full flex items-center gap-2 bg-red-50 border border-red-100 text-red-700 text-sm px-4 py-3 rounded-xl">
                <Phone className="w-4 h-4 flex-shrink-0" />
                <span>Se llamará al <strong>{telefonoEmergencia}</strong></span>
              </div>
            )}

            {!telefonoEmergencia && (
              <div className="w-full flex items-center gap-2 bg-amber-50 border border-amber-100 text-amber-700 text-sm px-4 py-3 rounded-xl">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>No hay número de emergencia configurado.</span>
              </div>
            )}

            {error && (
              <div className="w-full flex items-center gap-2 bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-xl">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}

            <div className="w-full flex flex-col gap-3">
              <button
                onClick={handleConfirmar}
                disabled={enviando}
                className="w-full bg-[#E53E3E] hover:bg-red-700 disabled:opacity-60 text-white font-black py-4 rounded-2xl transition-colors flex items-center justify-center gap-2"
              >
                <ShieldAlert size={20} />
                {enviando ? "Enviando alerta..." : "Sí, necesito ayuda"}
              </button>
              <button
                onClick={handleCerrar}
                disabled={enviando}
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-2xl transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}