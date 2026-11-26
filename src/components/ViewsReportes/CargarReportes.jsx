import { RefreshCw } from "lucide-react";

// Indicador compartido de carga para los apartados de Reportes.
export default function CargaReportes({ mensaje = "Cargando datos…", overlay = false }) {
  return (
    <div role="status" aria-live="polite" aria-label={mensaje}
      className={overlay
        ? "absolute inset-0 z-20 flex min-h-[260px] items-center justify-center rounded-[inherit] bg-white/90"
        : "w-full py-12 text-center text-sm text-slate-500"}>
      <div className="text-center text-sm text-slate-500">
        <RefreshCw size={24} className="mx-auto mb-3 animate-spin motion-reduce:animate-none text-[#1632A6]" aria-hidden="true" />
        <span>{mensaje}</span>
      </div>
    </div>
  );
}
