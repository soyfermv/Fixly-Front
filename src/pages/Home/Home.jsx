import { useState, useEffect, useCallback } from "react";
import { Building2, AlertTriangle, RefreshCw } from "lucide-react";
import GraficasDashboard from "./GraficasDashboard";
import MapeoCard from "./MapeoDashboard";
import Fraccionamiento from "../../components/ViewsFraccionamiento/FormularioFraccionamiento";
import { getFraccionamiento } from "../../services/authServiceTemp";
import FeatureGate from "../../components/FeatureGate";

// Skeleton loader para mientras carga
function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="grid grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-24 bg-gray-100 rounded-xl" />
        ))}
      </div>
      <div className="h-48 bg-gray-100 rounded-xl" />
      <div className="h-64 bg-gray-100 rounded-xl" />
    </div>
  );
}

// Banner de alerta de datos incompletos
function AlertaBanner({ onCompletar }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 bg-amber-50 border-l-4 border-amber-400 px-4 py-3 rounded-r-xl mb-6"
    >
      <AlertTriangle
        size={16}
        className="text-amber-500 mt-0.5 flex-shrink-0"
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-amber-900">
          Datos del fraccionamiento incompletos
        </p>
        <p className="text-xs text-amber-700 mt-0.5">
          Completa la información para que todos los módulos funcionen correctamente.
        </p>
      </div>
      <button
        onClick={onCompletar}
        className="bg-[#1632A6] hover:bg-[#1e40af] active:scale-95 text-white text-xs px-4 py-2 rounded-full transition-all duration-150 whitespace-nowrap flex-shrink-0"
      >
        Completar →
      </button>
    </div>
  );
}

// Header del modal
function ModalHeader({ onClose }) {
  return (
    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
      <div className="flex items-center gap-3">
        <div className="bg-[#1632A6] text-white p-2.5 rounded-xl flex-shrink-0">
          <Building2 size={18} />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-gray-800">
            Datos del fraccionamiento
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Completa los campos requeridos
          </p>
        </div>
      </div>
      <button
        onClick={onClose}
        aria-label="Cerrar modal"
        className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors"
      >
        ✕
      </button>
    </div>
  );
}

export default function Home() {
  const [showModal, setShowModal] = useState(false);
  const [fraccionamientoCompleto, setFraccionamientoCompleto] = useState(null); // null = cargando
  const [error, setError] = useState(false);

  const obtenerFraccionamiento = useCallback(() => {
    getFraccionamiento()
      .then((res) => {
        const f = res.data;
        const completo = f.estado && f.municipio && f.colonia && f.calle;
        setFraccionamientoCompleto(!!completo);
      })
      .catch(() => {
        setFraccionamientoCompleto(false);
        setError(true);
      });
  }, []);

  const cargarFraccionamiento = () => {
    setError(false); setFraccionamientoCompleto(null); obtenerFraccionamiento();
  };
  useEffect(() => { obtenerFraccionamiento(); }, [obtenerFraccionamiento]);

  const handleGuardar = () => {
    setFraccionamientoCompleto(true);
    setShowModal(false);
  };

  // Bloquea scroll del body cuando el modal está abierto
  useEffect(() => {
    if (showModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [showModal]);

    return (
        <div className="bg-white rounded-xl shadow-md p-6">

      {/* Estado: cargando */}
      {fraccionamientoCompleto === null && !error && (
        <DashboardSkeleton />
      )}

      {/* Estado: error al cargar */}
      {error && (
        <div className="flex items-center gap-3 bg-red-50 border-l-4 border-red-400 px-4 py-3 rounded-r-xl mb-6">
          <p className="text-sm text-red-800 flex-1">
            No se pudo cargar la información del fraccionamiento.
          </p>
          <button
            onClick={cargarFraccionamiento}
            className="flex items-center gap-1.5 text-xs text-red-700 hover:text-red-900 font-medium"
          >
            <RefreshCw size={13} />
            Reintentar
          </button>
        </div>
      )}

      {/* Contenido principal */}
      {fraccionamientoCompleto !== null && (
        <>
          {!fraccionamientoCompleto && (
            <AlertaBanner onCompletar={() => setShowModal(true)} />
          )}
          <FeatureGate feature="dashboard_metricas" showLocked>
            <GraficasDashboard />
          </FeatureGate>
          <FeatureGate feature="mapa_lotes" showLocked>
            <MapeoCard />
          </FeatureGate>
        </>
      )}

      {/* Modal mejorado */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
          onClick={(e) => {
            // Cierra al hacer clic fuera del modal
            if (e.target === e.currentTarget) setShowModal(false);
          }}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-xl
                        animate-in fade-in slide-in-from-bottom-4 duration-200"
          >
            <ModalHeader onClose={() => setShowModal(false)} />
            <Fraccionamiento onGuardar={handleGuardar} isModal={true} />
          </div>
        </div>
      )}
    </div>
  );
}