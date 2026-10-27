import { useState, useEffect, useRef, useCallback } from "react";
import { ImageOff, X } from "lucide-react";
import ReporteFormModal from '../../components/ViewsReportes/ReporteFormModal';
import PagoFormModal from '../../components/ViewsFinanzas/PagoFormModal';
import {getLotes, getFraccionamiento, subirPlano, createReporte, createPago } from "../../services/authServiceTemp";
import { showMessage } from '../../Utils/systemMessages';
import { validarPlano, errorSubidaPlano } from '../../Utils/planoUpload';

// ─── HELPERS ────────────────────────────────────────────────
function getLoteStyle(lote) {
  const reportes = lote.reportes_activos || 0;
  const saldoPendiente = lote.saldo_pendiente || 0;

  if (reportes >= 4)
    return { color: "#ef4444", fillColor: "rgba(239,68,68,0.55)", label: "Crítico", labelBg: "bg-red-100", labelText: "text-red-600" };
  if (saldoPendiente > 0 && reportes > 0)
    return { color: "#f97316", fillColor: "rgba(249,115,22,0.55)", label: "Atención", labelBg: "bg-orange-100", labelText: "text-orange-600" };
  if (saldoPendiente > 0)
    return { color: "#eab308", fillColor: "rgba(234,179,8,0.55)", label: "Moroso", labelBg: "bg-yellow-100", labelText: "text-yellow-700" };
  if (!lote.propietario)
    return { color: "#94a3b8", fillColor: "rgba(148,163,184,0.35)", label: "Deshabitado", labelBg: "bg-slate-100", labelText: "text-slate-600" };
  if (reportes > 0)
    return { color: "#3b82f6", fillColor: "rgba(59,130,246,0.45)", label: "Con reporte", labelBg: "bg-blue-100", labelText: "text-blue-700" };
  return { color: "#22c55e", fillColor: "rgba(34,197,94,0.35)", label: "Al corriente", labelBg: "bg-green-100", labelText: "text-green-700" };
}

function formatMoney(amount) {
  return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(amount);
}

function parseCoordenadas(raw) {
  if (!raw) return null;
  if (typeof raw === "object" && "x" in raw && "y" in raw) return raw;
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      if ("x" in parsed && "y" in parsed) return parsed;
    } catch (error) { console.error('No se pudo cargar el plano:', error); }
  }
  // Coordenadas GeoJSON del sistema anterior — ignorar
  return null;
}

// ─── PLANO UPLOADER ─────────────────────────────────────────
function PlanoUploader({ onUpload, uploading }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const handleFile = (file) => {
    if (!file) return;
    onUpload(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div className="w-full flex flex-col items-center justify-center">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !uploading && inputRef.current?.click()}
        className={`
          w-full max-w-2xl flex flex-col items-center justify-center gap-4
          rounded-2xl border-2 border-dashed transition-all cursor-pointer
          py-20 px-8
          ${dragging ? "border-blue-400 bg-blue-50" : "border-slate-200 bg-slate-50 hover:border-slate-300 hover:bg-slate-100"}
          ${uploading ? "pointer-events-none opacity-60" : ""}
        `}
      >
        <div className="w-16 h-16 rounded-2xl bg-white shadow-sm flex items-center justify-center text-3xl">
          🗺️
        </div>

        <div className="text-center">
          <p className="text-[15px] font-bold text-slate-800">
            {uploading ? "Subiendo plano..." : "Sube el plano del fraccionamiento"}
          </p>
          <p className="text-[12px] text-slate-400 mt-1">
            Arrastra una imagen aquí o haz clic para seleccionar
          </p>
          <p className="text-[11px] text-slate-300 mt-1">
            JPG, PNG o WEBP · Máx. 5 MB
          </p>
        </div>

        {!uploading && (
          <button className="px-5 py-2 rounded-xl bg-slate-900 text-white text-[13px] font-bold border-0 cursor-pointer hover:bg-slate-700 transition-colors">
            Seleccionar imagen
          </button>
        )}

        {uploading && (
          <div className="w-8 h-8 border-2 border-slate-300 border-t-slate-700 rounded-full animate-spin" />
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => { handleFile(e.target.files[0]); e.target.value = ''; }}
      />
    </div>
  );
}

// ─── PIN ────────────────────────────────────────────────────
function LotePin({ lote, onClick, onMouseEnter, onMouseLeave }) {
  const s = getLoteStyle(lote);
  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-full cursor-pointer group"
      style={{ left: `${lote.coordenadas.x}%`, top: `${lote.coordenadas.y}%` }}
      onClick={() => onClick(lote)}
      onMouseEnter={(e) => onMouseEnter(lote, e)}
      onMouseLeave={onMouseLeave}
    >
      {/* Pin */}
      <div
        className="w-7 h-7 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white text-[10px] font-black transition-transform group-hover:scale-125"
        style={{ backgroundColor: s.color }}
      >
        {lote.numero}
      </div>
      {/* Tail */}
      <div
        className="w-0 h-0 mx-auto"
        style={{
          borderLeft: "5px solid transparent",
          borderRight: "5px solid transparent",
          borderTop: `6px solid ${s.color}`,
        }}
      />
    </div>
  );
}

// ─── TOOLTIP ────────────────────────────────────────────────
function Tooltip({ lote, pos }) {
  if (!lote) return null;
  const s = getLoteStyle(lote);
  const reportes = lote.reportes_activos || 0;
  const mesesAdeudo = lote.meses_adeudo || 0;
  const saldoPendiente = lote.saldo_pendiente || 0;

  let left = pos.x + 18;
  let top = pos.y - 10;
  if (typeof window !== "undefined" && left + 260 > window.innerWidth) left = pos.x - 270;

  return (
    <div
      className="fixed z-[1001] pointer-events-none min-w-[250px] bg-white rounded-2xl shadow-2xl p-4"
      style={{ top, left, border: `1.5px solid ${s.color}` }}
    >
      <div className="flex justify-between items-start mb-3">
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Lote #{lote.numero} · Manzana {lote.manzana}
          </p>
          <p className="text-[15px] font-extrabold text-slate-900 mt-0.5">
            {lote.propietario?.nombre || `${lote.propietario?.usuario?.nombre || ""} ${lote.propietario?.usuario?.apellido_paterno || ""}`.trim() || "Sin residente"}
          </p>
        </div>
        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${s.labelBg} ${s.labelText}`}>
          {s.label}
        </span>
      </div>

      <div className="flex flex-col gap-1.5 text-[12px]">
        <div className="flex justify-between">
          <span className="text-slate-500"> Reportes activos</span>
          <span className={`font-bold ${reportes >= 4 ? "text-red-500" : reportes > 0 ? "text-blue-500" : "text-green-600"}`}>
            {reportes}
          </span>
        </div>
        {saldoPendiente > 0 ? (
          <>
            <div className="flex justify-between">
              <span className="text-slate-500"> Adeudo total</span>
              <span className="font-bold text-red-500">{formatMoney(saldoPendiente)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500"> Meses atrasados</span>
              <span className="font-bold text-amber-500">{mesesAdeudo}</span>
            </div>
          </>
        ) : lote.propietario ? (
          <div className="flex justify-between">
            <span className="text-slate-500"> Cuotas</span>
            <span className="font-bold text-green-600">Al día</span>
          </div>
        ) : null}
        {lote.propietario && (
          <div className="flex justify-between">
            <span className="text-slate-500"> Tipo</span>
            <span className="font-bold text-slate-800">
              {lote.propietario?.tipo || lote.propietario?.tipo_residente?.nombre || "Residente"}
            </span>
          </div>
        )}
      </div>

      <p className="mt-3 pt-2 border-t border-slate-100 text-[10px] text-slate-400">
        Clic para ver detalles completos
      </p>
    </div>
  );
}

// ─── MODAL ──────────────────────────────────────────────────
function LoteModal({ lote, onClose, onReporte, onPago }) {
  if (!lote) return null;
  //console.log("Lote seleccionado:", lote);
  const s = getLoteStyle(lote);
  const reportes = lote.reportes_activos || 0;
  const saldoPendiente = lote.saldo_pendiente || 0;
  const totalCargos = lote.total_cargos || 0;
  const totalPagos = lote.total_pagos || 0;
  const mesesAdeudo = lote.meses_adeudo || 0;
const nombrePropietario = lote.propietario?.nombre 
  || `${lote.propietario?.usuario?.nombre || ""} ${lote.propietario?.usuario?.apellido_paterno || ""}`.trim()
  || "Sin residente asignado";
const emailPropietario = lote.propietario?.email || lote.propietario?.usuario?.email;
const telefonoPropietario = lote.propietario?.telefono || lote.propietario?.usuario?.telefono;
const tipoPropietario = lote.propietario?.tipo || lote.propietario?.tipo_residente?.nombre || "Propietario";

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-white rounded-2xl p-7 w-[420px] max-h-[90vh] overflow-y-auto shadow-2xl"
        style={{ border: `2px solid ${s.color}` }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-start mb-5">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
              Lote #{lote.numero} · Manzana {lote.manzana}
            </p>
            <p className="text-xl font-black text-slate-900 mt-1">
              {nombrePropietario}
            </p>
            {emailPropietario && (
              <p className="text-[11px] text-slate-500 mt-1">{emailPropietario}</p>
            )}
            {telefonoPropietario && (
              <p className="text-[11px] text-slate-500">{telefonoPropietario}</p>
            )}
          </div>
          <div className="flex flex-col items-end gap-2">
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 cursor-pointer border-0 transition-colors"
            >✕</button>
            <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${s.labelBg} ${s.labelText}`}>
              {s.label}
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-2.5 mb-4">
          {[
            { value: reportes, label: "Reportes activos", cls: reportes >= 4 ? "text-red-500" : reportes > 0 ? "text-blue-500" : "text-green-600" },
            { value: formatMoney(saldoPendiente), label: "Adeudo", cls: saldoPendiente > 0 ? "text-red-500" : "text-green-600" },
            { value: formatMoney(totalCargos), label: "Total cargos", cls: "text-slate-800" },
            { value: formatMoney(totalPagos), label: "Total pagado", cls: "text-green-600" },
          ].map(({ icon, value, label, cls }) => (
            <div key={label} className="bg-slate-50 rounded-xl p-3">
              <p className="text-base mb-1">{icon}</p>
              <p className={`text-[17px] font-black ${cls}`}>{value}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Alertas */}
        {saldoPendiente > 0 && (
          <div className="px-4 py-2.5 rounded-xl mb-3 bg-yellow-50 border border-yellow-200 text-yellow-800 text-[12px] font-semibold">
            {mesesAdeudo} {mesesAdeudo === 1 ? "mes" : "meses"} de cuota pendiente
          </div>
        )}
        {reportes >= 4 && (
          <div className="px-4 py-2.5 rounded-xl mb-3 bg-red-50 border border-red-200 text-red-800 text-[12px] font-semibold">
            Múltiples reportes activos — Requiere atención inmediata
          </div>
        )}
        {!lote.propietario && (
          <div className="px-4 py-2.5 rounded-xl mb-3 bg-slate-50 border border-slate-200 text-slate-600 text-[12px] font-semibold">
            Lote sin residente asignado
          </div>
        )}

        {/* Info residente */}
        {lote.propietario && (
          <div className="bg-slate-50 rounded-xl p-3 mb-4">
            <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Información del residente</p>
            <div className="space-y-1 text-[12px]">
              <div className="flex justify-between">
                <span className="text-slate-500">Tipo:</span>
                <span className="font-semibold text-slate-700">{tipoPropietario}</span>
              </div>
            </div>
          </div>
        )}

        {/* Botones */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onReporte(lote)}
            className="py-2.5 rounded-xl text-[13px] font-bold bg-blue-500 text-white border-0 cursor-pointer hover:bg-blue-600 transition-colors"
          >
            + Reporte
          </button>
          {lote.propietario && (
            <button
              onClick={() => onPago(lote)}
              className="py-2.5 rounded-xl text-[13px] font-bold bg-green-500 text-white border-0 cursor-pointer hover:bg-green-600 transition-colors"
            >
              Registrar pago
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── LEYENDA ─────────────────────────────────────────────────
function Leyenda() {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1.5 px-3 py-2 bg-white/90 rounded-xl backdrop-blur-sm border border-white/60 shadow">
      {[
        { cls: "bg-green-500", label: "Al corriente" },
        { cls: "bg-blue-500", label: "Con reportes" },
        { cls: "bg-yellow-400", label: "Moroso" },
        { cls: "bg-orange-500", label: "Moroso + reportes" },
        { cls: "bg-red-500", label: "Crítico" },
        { cls: "bg-slate-400", label: "Deshabitado" },
      ].map((item) => (
        <div key={item.label} className="flex items-center gap-1.5">
          <div className={`w-2.5 h-2.5 rounded-sm ${item.cls}`} />
          <span className="text-[11px] text-slate-500">{item.label}</span>
        </div>
      ))}
    </div>
  );
}

// ─── MAIN ────────────────────────────────────────────────────
export default function MapaLotes() {
  const [lotes, setLotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [planoUrl, setPlanoUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [errorPlano, setErrorPlano] = useState('');
  const [hovered, setHovered] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("todos");
  const [isReporteOpen, setIsReporteOpen] = useState(false);
  const [isPagoOpen, setIsPagoOpen] = useState(false);
  const [loteAccion, setLoteAccion] = useState(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const [fracRes, lotesRes] = await Promise.all([
        getFraccionamiento(),
        getLotes(),
      ]);

      // Plano
      if (fracRes.data.plano_imagen) {
        setPlanoUrl(fracRes.data.plano_imagen);
      }

      // Lotes — parsear coordenadas x/y
      const lotesParseados = lotesRes.data.map((lote) => ({
        ...lote,
        coordenadas: parseCoordenadas(lote.coordenadas),
      }));
      setLotes(lotesParseados);
    } catch (error) {
      console.error("Error cargando datos:", error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleSaveReporte = async (formData) => {
  try {
    await createReporte(formData);
    setIsReporteOpen(false);
    await loadInitialData();
    } catch (error) {
      console.error('Error al guardar reporte:', error);
    }
  };

  const handleSavePago = async (form) => {
    try {
      await createPago(form);
      setIsPagoOpen(false);
      await loadInitialData();
    } catch (error) {
      console.error('Error al guardar pago:', error);
    }
  };

  const handleSubirPlano = async (file) => {
    if (!file || uploading) return;
    setErrorPlano('');
    const validationError = validarPlano(file);
    if (validationError) {
      setErrorPlano(validationError);
      showMessage(validationError, { title: 'Revisa la imagen del plano', variant: 'warning' });
      return;
    }
    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("plano", file);
      const res = await subirPlano(formData);
      setPlanoUrl(res.data.plano_imagen);
    } catch (error) {
      console.error("Error subiendo plano:", error);
      console.error("Detalle:", error.response?.data);
      const mensaje = errorSubidaPlano(error);
      setErrorPlano(mensaje);
      showMessage(mensaje, { title: 'No se pudo subir el plano', variant: 'error' });
    } finally {
      setUploading(false);
    }
  };

  const handleMouseMove = useCallback((e) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  }, []);

  // ── Filtros ──
  const filterFns = {
    todos: () => true,
    criticos: (l) => (l.reportes_activos || 0) >= 4,
    morosos: (l) => (l.saldo_pendiente || 0) > 0,
    deshabitados: (l) => !l.propietario,
    ok: (l) => (l.reportes_activos || 0) === 0 && (l.saldo_pendiente || 0) === 0 && l.propietario,
  };

  const counts = {
    criticos: lotes.filter((l) => (l.reportes_activos || 0) >= 4).length,
    morosos: lotes.filter((l) => (l.saldo_pendiente || 0) > 0).length,
    deshabitados: lotes.filter((l) => !l.propietario).length,
    ok: lotes.filter((l) => (l.reportes_activos || 0) === 0 && (l.saldo_pendiente || 0) === 0 && l.propietario).length,
  };

  const filterButtons = [
    { key: "todos", label: "Todos", count: lotes.length, active: "bg-slate-800 text-white border-slate-800", inactive: "bg-white text-slate-600 border-slate-200" },
    { key: "criticos", label: "Críticos", count: counts.criticos, active: "bg-red-500 text-white border-red-500", inactive: "bg-white text-red-500 border-red-200" },
    { key: "morosos", label: "Morosos", count: counts.morosos, active: "bg-amber-500 text-white border-amber-500", inactive: "bg-white text-amber-600 border-amber-200" },
    { key: "deshabitados", label: "Deshabitados", count: counts.deshabitados, active: "bg-slate-500 text-white border-slate-500", inactive: "bg-white text-slate-600 border-slate-200" },
    { key: "ok", label: "Al corriente", count: counts.ok, active: "bg-green-500 text-white border-green-500", inactive: "bg-white text-green-600 border-green-200" },
  ];

  const lotesConPin = lotes.filter((l) => l.coordenadas).filter(filterFns[filter]);
  const lotesSinPin = lotes.filter((l) => !l.coordenadas).length;

  // ── Loading ──
  if (loading) {
    return (
      <div className="w-full flex justify-center mt-6">
        <div className="w-full max-w-7xl">
          <div className="h-10 w-64 bg-slate-100 rounded-full animate-pulse mb-4" />
          <div className="h-[600px] w-full bg-slate-100 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <>
    <div className="w-full flex justify-center mt-6 relative" onMouseMove={handleMouseMove}>
      <div className="relative w-full max-w-7xl flex flex-col gap-4">
        {errorPlano && (
          <section role="alert" className="flex items-start gap-4 rounded-2xl border border-rose-200 bg-gradient-to-r from-rose-50 to-white p-5 shadow-sm">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
              <ImageOff size={25} aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-slate-900">No se pudo subir el plano</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{errorPlano}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                <span className="rounded-full border border-rose-200 bg-white px-3 py-1 text-rose-700">Máximo 5 MB</span>
                <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-600">JPG · PNG · WEBP</span>
              </div>
            </div>
            <button type="button" aria-label="Cerrar aviso del plano" onClick={() => setErrorPlano('')} className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-100 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600">
              <X size={18} aria-hidden="true" />
            </button>
          </section>
        )}

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex flex-wrap gap-2">
            {filterButtons.map((fb) => (
              <button
                key={fb.key}
                onClick={() => setFilter(fb.key)}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-[12px] font-bold border cursor-pointer transition-all ${filter === fb.key ? fb.active : fb.inactive}`}
              >
                {fb.label}
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${filter === fb.key ? "bg-white/25 text-white" : "bg-slate-100 text-slate-500"}`}>
                  {fb.count}
                </span>
              </button>
            ))}
          </div>

          {/* Botón cambiar plano */}
          {planoUrl && (
            <label className="flex items-center gap-2 px-4 py-1.5 rounded-full text-[12px] font-bold border border-slate-200 bg-white text-slate-600 cursor-pointer hover:bg-slate-50 transition-colors">
              Cambiar plano
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files[0];
                  handleSubirPlano(file);
                  e.target.value = '';
                }}
              />
            </label>
          )}
        </div>

        {/* Sin plano */}
        {!planoUrl && (
          <div className="w-full rounded-2xl border border-slate-100 bg-white shadow-sm p-10">
            <p className="text-center text-[13px] font-bold text-slate-700 mb-1">No hay plano registrado</p>
            <p className="text-center text-[12px] text-slate-400 mb-8">
              Sube el plano del fraccionamiento para visualizar los lotes sobre él.
            </p>
            <PlanoUploader onUpload={handleSubirPlano} uploading={uploading} />
          </div>
        )}

        {/* Con plano */}
        {planoUrl && (
          <div className="relative w-full rounded-2xl overflow-hidden shadow-lg border border-slate-100 bg-slate-50">
            {/* Imagen del plano */}
            <div className="relative w-full select-none">
              <img
                src={planoUrl}
                alt="Plano del fraccionamiento"
                className="w-full h-auto block"
                draggable={false}
              />

              {/* Pines sobre el plano */}
              {lotesConPin.map((lote) => (
                <LotePin
                  key={lote.id}
                  lote={lote}
                  onClick={setSelected}
                  onMouseEnter={(l) => setHovered(l)}
                  onMouseLeave={() => setHovered(null)}
                />
              ))}
            </div>

            {/* Leyenda */}
            <div className="absolute bottom-3 left-3 z-10">
              <Leyenda />
            </div>

            {/* Aviso lotes sin pin */}
            {lotesSinPin > 0 && (
              <div className="absolute top-3 right-3 z-10 bg-white/90 backdrop-blur-sm rounded-xl px-3 py-2 shadow text-[11px] text-slate-500 border border-slate-100">
                {lotesSinPin} {lotesSinPin === 1 ? "lote sin" : "lotes sin"} ubicación en el plano
              </div>
            )}

            {/* Overlay subiendo */}
            {uploading && (
              <div className="absolute inset-0 bg-white/70 backdrop-blur-sm flex flex-col items-center justify-center gap-3 z-20">
                <div className="w-10 h-10 border-2 border-slate-200 border-t-slate-700 rounded-full animate-spin" />
                <p className="text-[13px] font-bold text-slate-600">Subiendo plano...</p>
              </div>
            )}
          </div>
        )}
      </div>

      <Tooltip lote={hovered} pos={mousePos} />
      <LoteModal lote={selected} onClose={() => setSelected(null)} onReporte={(lote) => { setLoteAccion(lote); setSelected(null); setIsReporteOpen(true); }} onPago={(lote) => { setLoteAccion(lote); setSelected(null); setIsPagoOpen(true); }} />
      
    </div>
    <ReporteFormModal
      isOpen={isReporteOpen}
      onClose={() => setIsReporteOpen(false)}
      onSave={handleSaveReporte}
      lotes={lotes}
      initialData={{ id_lote: loteAccion?.id }}
    />

    <PagoFormModal
      isOpen={isPagoOpen}
      onClose={() => setIsPagoOpen(false)}
      onSave={handleSavePago}
    />
    </>
  );
  
}
