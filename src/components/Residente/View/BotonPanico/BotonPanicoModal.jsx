import { useEffect, useState } from "react";
import { ShieldAlert, X, AlertTriangle, Phone } from "lucide-react";
import { getFraccionamiento } from "../../../../services/authServiceTemp";

function LlamadaEmergencia({ onClose }) {
  const [consulta, setConsulta] = useState({ cargando: true, telefono: "", error: null });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let activo = true;

    // Consultar el teléfono actual cada vez que se abre el modal o se reintenta.
    getFraccionamiento()
      .then(({ data }) => {
        if (activo) {
          setConsulta({ cargando: false, telefono: String(data.telefono_emergencia ?? "").trim(), error: null });
        }
      })
      .catch(() => {
        if (activo) {
          setConsulta({ cargando: false, telefono: "", error: "No se pudo consultar el teléfono de emergencia. Vuelve a intentar." });
        }
      });

    return () => { activo = false; };
  }, [intento]);

  const reintentar = () => {
    setConsulta({ cargando: true, telefono: "", error: null });
    setIntento((valor) => valor + 1);
  };

  const numeroMarcado = consulta.telefono.replace(/[\s().-]/g, "");
  const telefonoValido = /^\+?\d{7,15}$/.test(numeroMarcado);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div role="dialog" aria-modal="true" aria-labelledby="titulo-panico" className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl relative">
        <button type="button" onClick={onClose} aria-label="Cerrar" className="absolute top-5 right-5 p-2 rounded-full hover:bg-gray-100 text-gray-400">
          <X size={18} />
        </button>

        <div className="flex flex-col items-center text-center gap-5">
          <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center">
            <ShieldAlert className="w-10 h-10 text-red-600" />
          </div>

          <div>
            <h2 id="titulo-panico" className="text-xl font-black text-gray-900 mb-1">Botón de pánico</h2>
            <p className="text-sm text-gray-500">
              Abre el marcador con el teléfono de emergencia de tu fraccionamiento.
              Confirma la llamada en tu dispositivo.
            </p>
          </div>

          {consulta.cargando && <p role="status" className="text-sm text-gray-500">Consultando teléfono de emergencia...</p>}

          {!consulta.cargando && !consulta.error && telefonoValido && (
            <div className="w-full flex items-center gap-2 bg-red-50 border border-red-100 text-red-700 text-sm px-4 py-3 rounded-xl">
              <Phone className="w-4 h-4 flex-shrink-0" />
              <span>Teléfono de emergencia: <strong>{consulta.telefono}</strong></span>
            </div>
          )}

          {!consulta.cargando && !consulta.error && !telefonoValido && (
            <div role="alert" className="w-full flex items-center gap-2 bg-amber-50 border border-amber-100 text-amber-700 text-sm px-4 py-3 rounded-xl">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{consulta.telefono ? "El número de emergencia configurado no es válido. Contacta a la administración." : "No hay número de emergencia configurado. Contacta a la administración."}</span>
            </div>
          )}

          {consulta.error && (
            <div role="alert" className="w-full flex items-center gap-2 bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-xl">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{consulta.error}</span>
            </div>
          )}

          <div className="w-full flex flex-col gap-3">
            {!consulta.cargando && !consulta.error && telefonoValido ? (
              <a href={`tel:${numeroMarcado}`} className="w-full bg-[#E53E3E] hover:bg-red-700 text-white font-black py-4 rounded-2xl transition-colors flex items-center justify-center gap-2">
                <Phone size={20} />
                Llamar a emergencias
              </a>
            ) : (
              <button type="button" disabled className="w-full bg-[#E53E3E] opacity-60 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-2">
                <Phone size={20} />
                Llamar a emergencias
              </button>
            )}
            {!consulta.cargando && (consulta.error || !telefonoValido) && (
              <button type="button" onClick={reintentar} className="w-full text-red-700 font-semibold py-2 rounded-2xl hover:bg-red-50">
                Volver a consultar
              </button>
            )}
            <button type="button" onClick={onClose} className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-2xl transition-colors">
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BotonPanicoModal({ isOpen, onClose }) {
  return isOpen ? <LlamadaEmergencia onClose={onClose} /> : null;
}
