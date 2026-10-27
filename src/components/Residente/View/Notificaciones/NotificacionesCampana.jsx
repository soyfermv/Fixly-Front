import AsyncButton from "../../../AsyncButton";
import { useState, useEffect, useCallback, useRef } from "react";
import { Bell, CheckCheck, X, ClipboardList, CreditCard, Megaphone, Loader2, House, Building2, Trash2 } from "lucide-react";
import { sileo, Toaster } from "sileo";
import "sileo/styles.css";
import { useNavigate } from "react-router-dom";
import { getNotificaciones, marcarNotificacionLeida, marcarTodasLeidas, limpiarHistorialNotificaciones } from "../../../../services/authServiceTemp";

import ResidentDialog from '../ResidentDialog';
import ResidentActionButton from '../ResidentActionButton';

const POLLING_INTERVAL = 5_000;
const destino = (n, rutas) => n.tipo === 'reporte' && /^\/(?:residente\/)?reportes\?/.test(n.url || '') ? n.url : rutas[n.tipo] ?? '/home';
const categoriaReporte = n => n.categoriaReporte === 'domicilio' ? 'Ayuda a domicilio' : n.categoriaReporte === 'fraccionamiento' ? 'Fraccionamiento' : n.idReporte ? 'Reporte anterior' : null;


async function fetchNotificaciones() {
  const res = await getNotificaciones();
  return res.data;
}

async function marcarLeidaAPI(id) {
  await marcarNotificacionLeida(id);
}

async function marcarTodasLeidasAPI() {
  await marcarTodasLeidas();
}



function useNotificaciones(rutasTipo, etiquetasBoton) {
  const navigate = useNavigate();
  const [notificaciones, setNotificaciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const prevIdsRef = useRef(new Set());
  const clearedThroughRef = useRef(0);
  const clearRunningRef = useRef(false);
  const [limpiando, setLimpiando] = useState(false);

  const noLeidas = notificaciones.filter((n) => !n.leida).length;

  const lanzarToast = useCallback((n) => {
    const ruta = destino(n, rutasTipo);
    const boton = {
      title: categoriaReporte(n) ? 'Ver ' + categoriaReporte(n).toLowerCase() + ' →' : etiquetasBoton[n.tipo] ?? 'Ver →',
      onClick: () => navigate(ruta),
    };
    const opts = {
      title: n.titulo,
      description: n.descripcion,
      autopilot: { expand: 500, collapse: 4000 },
      button: boton,
    };

    if (n.tipo === "reporte") {
      if (n.estadoReporte === "resuelto") sileo.success(opts);
      else if (n.estadoReporte === "rechazado") sileo.error(opts);
      else sileo.info(opts);
    } else if (n.tipo === "pago") {
      sileo.warning(opts);
    } else {
      sileo.info(opts);
    }
  }, [rutasTipo, etiquetasBoton, navigate]);

  const cargar = useCallback(async (esPolling = false) => {
    try {
      const data = (await fetchNotificaciones()).filter(n => Number(n.id) > clearedThroughRef.current);

      if (esPolling) {
        data.filter((n) => !prevIdsRef.current.has(n.id)).forEach((n) => lanzarToast(n));
      }

      prevIdsRef.current = new Set(data.map((n) => n.id));
      setNotificaciones(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }, [lanzarToast]);

  useEffect(() => { cargar(false); }, [cargar]);
  useEffect(() => {  
    const interval = setInterval(() => cargar(true), POLLING_INTERVAL);
    return () => clearInterval(interval);
  }, [cargar]);

  const marcarLeida = useCallback(async (id) => {
    await marcarLeidaAPI(id);
    setNotificaciones((prev) => prev.map((n) => (n.id === id ? { ...n, leida: true } : n)));
  }, []);

  const marcarTodasLeidas = useCallback(async () => {
    await marcarTodasLeidasAPI();
    setNotificaciones((prev) => prev.map((n) => ({ ...n, leida: true })));
  }, []);

  const limpiarHistorial = useCallback(async hastaId => {
    if (clearRunningRef.current) return false;
    clearRunningRef.current = true; setLimpiando(true);
    try {
      await limpiarHistorialNotificaciones(hastaId);
      clearedThroughRef.current = Math.max(clearedThroughRef.current, hastaId);
      setNotificaciones(prev => prev.filter(n => Number(n.id) > hastaId));
      prevIdsRef.current = new Set([...prevIdsRef.current].filter(id => Number(id) > hastaId));
      return true;
    } finally { clearRunningRef.current = false; setLimpiando(false); }
  }, []);

  return { notificaciones, noLeidas, cargando, error, marcarLeida, marcarTodasLeidas, limpiarHistorial, limpiando };
}

function tiempoRelativo(fechaISO) {
  const diff = Date.now() - new Date(fechaISO).getTime();
  const min = Math.floor(diff / 60_000);
  if (min < 1) return "Ahora mismo";
  if (min < 60) return `Hace ${min} min`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `Hace ${hrs} h`;
  const dias = Math.floor(hrs / 24);
  return `Hace ${dias} día${dias > 1 ? "s" : ""}`;
}

const ICONOS_TIPO = { reporte: ClipboardList, pago: CreditCard, aviso: Megaphone };
const COLORES_TIPO = {
  reporte: { bg: "bg-blue-50",   icon: "text-blue-500"   },
  pago:    { bg: "bg-amber-50",  icon: "text-amber-500"  },
  aviso:   { bg: "bg-purple-50", icon: "text-purple-500" },
};
const ETIQUETAS_ESTADO = {
  pendiente:  { label: "Pendiente",  color: "bg-gray-100 text-gray-600"   },
  en_proceso: { label: "En proceso", color: "bg-blue-100 text-blue-700"   },
  resuelto:   { label: "Resuelto",   color: "bg-green-100 text-green-700" },
  rechazado:  { label: "Rechazado",  color: "bg-red-100 text-red-700"     },
};

function NotificacionItem({ notif, onMarcarLeida, onNavegar }) {
  const Icono = notif.tipo === 'reporte' && notif.categoriaReporte === 'domicilio' ? House : notif.tipo === 'reporte' && notif.categoriaReporte === 'fraccionamiento' ? Building2 : ICONOS_TIPO[notif.tipo] ?? Bell;
  const [opening, setOpening] = useState(false);
  const colores = COLORES_TIPO[notif.tipo] ?? COLORES_TIPO.aviso;
  const estadoInfo = notif.estadoReporte ? ETIQUETAS_ESTADO[notif.estadoReporte] : null;

  const handleClick = async () => {
    if (opening) return;
    setOpening(true);
    try { if (!notif.leida) await onMarcarLeida(notif.id); }
    catch { /* La navegación sigue disponible si falla marcar como leída. */ }
    finally { setOpening(false); onNavegar(notif); }
  };

  return (
    <button type="button" disabled={opening} aria-busy={opening}
      className={`relative w-full text-left flex gap-3 px-4 py-3 transition-colors cursor-pointer
        ${!notif.leida ? "bg-blue-50/60 hover:bg-blue-50" : "hover:bg-gray-50"}`}
      onClick={handleClick}
    >
      {!notif.leida && (
        <span className="absolute left-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-blue-500" />
      )}
      <div className={`mt-0.5 flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${colores.bg}`}>
        {opening ? <Loader2 className="h-4 w-4 animate-spin text-blue-500" /> : <Icono className={`w-4 h-4 ${colores.icon}`} />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className={`text-sm leading-snug ${!notif.leida ? "font-semibold text-gray-900" : "font-medium text-gray-700"}`}>
            {notif.titulo}
          </p>
          <span className="text-xs text-gray-400 whitespace-nowrap flex-shrink-0 mt-0.5">
            {tiempoRelativo(notif.fecha)}
          </span>
        </div>
        <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{notif.descripcion}</p>
        {categoriaReporte(notif) && <span className="mr-2 mt-1.5 inline-block rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">{categoriaReporte(notif)}</span>}
        {estadoInfo && (
          <span className={`inline-block mt-1.5 text-xs px-2 py-0.5 rounded-full font-medium ${estadoInfo.color}`}>
            {estadoInfo.label}
          </span>
        )}
      </div>
    </button>
  );
}

function NotificacionesPanel({ notificaciones, noLeidas, cargando, error, onMarcarLeida, onMarcarTodasLeidas, onCerrar, onNavegar, onLimpiar, limpiando }) {
  const panelRef = useRef(null);

  useEffect(() => {
    function handleClickFuera(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) onCerrar();
    }
    document.addEventListener("mousedown", handleClickFuera);
    return () => document.removeEventListener("mousedown", handleClickFuera);
  }, [onCerrar]);

  return (
    <div
      ref={panelRef}
      className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50"
      style={{ maxHeight: "520px", display: "flex", flexDirection: "column" }}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-gray-900 text-sm">Notificaciones</h3>
          {noLeidas > 0 && (
            <span className="text-xs bg-blue-500 text-white rounded-full px-1.5 py-0.5 font-medium leading-none">
              {noLeidas}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {noLeidas > 0 && (
            <AsyncButton loadingLabel="Actualizando..." onClick={onMarcarTodasLeidas} title="Marcar todas como leídas"
              className="p-1.5 rounded-lg text-gray-400 hover:text-blue-500 hover:bg-blue-50 transition-colors">
              <CheckCheck className="w-4 h-4" />
            </AsyncButton>
          )}
          <button type="button" onClick={onLimpiar} disabled={cargando || !notificaciones.length || limpiando} title="Limpiar historial" aria-label="Limpiar historial de notificaciones" className="cursor-pointer rounded-lg p-1.5 text-red-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"><Trash2 className="h-4 w-4" /></button>
          <button type="button" aria-label="Cerrar notificaciones" onClick={onCerrar} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="overflow-y-auto flex-1">
        {cargando ? (
          <div className="flex flex-col items-center justify-center py-12 gap-2 text-gray-400">
            <Loader2 className="w-6 h-6 animate-spin" />
            <p className="text-sm">Cargando notificaciones…</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-12 gap-2 text-red-400">
            <X className="w-6 h-6" />
            <p className="text-sm text-center px-4">No se pudieron cargar las notificaciones.</p>
          </div>
        ) : notificaciones.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 gap-2 text-gray-400">
            <Bell className="w-8 h-8 opacity-30" />
            <p className="text-sm">Sin notificaciones por ahora</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {notificaciones.map((n) => (
              <NotificacionItem
                key={n.id}
                notif={n}
                onMarcarLeida={onMarcarLeida}
                onNavegar={onNavegar}
              />
            ))}
          </div>
        )}
      </div>

      {notificaciones.length > 0 && (
        <div className="border-t border-gray-100 px-4 py-2.5 text-center">
          <span className="text-xs text-gray-400">
            {notificaciones.length} notificacion{notificaciones.length !== 1 ? "es" : ""} en total
          </span>
        </div>
      )}
    </div>
  );
}

  export default function NotificacionesCampana({ rutasTipo, etiquetasBoton }) {
  const [abierto, setAbierto] = useState(false);
  const [confirmacion, setConfirmacion] = useState(null);
  const [errorLimpieza, setErrorLimpieza] = useState('');
  const navigate = useNavigate();



  const { notificaciones, noLeidas, cargando, error, marcarLeida, marcarTodasLeidas, limpiarHistorial, limpiando } =
    useNotificaciones(rutasTipo, etiquetasBoton);
  const pedirLimpieza = () => {
    if (!notificaciones.length || limpiando) return;
    setConfirmacion(notificaciones.reduce((max, n) => Math.max(max, Number(n.id)), 0));
    setErrorLimpieza(''); setAbierto(false);
  };
  const confirmarLimpieza = async () => {
    if (!confirmacion || limpiando) return;
    try {
      if (await limpiarHistorial(confirmacion)) {
        setConfirmacion(null);
        sileo.success({ title: 'Historial de notificaciones eliminado' });
      }
    } catch (error) {
      setErrorLimpieza(error.response?.data?.message || 'No se pudo borrar el historial. Vuelve a intentarlo.');
    }
  };
  const handleNavegar = (notif) => {
    setAbierto(false);
    navigate(destino(notif, rutasTipo));
  };

  return (
    <>
      <Toaster position="top-center" theme="light" />
      <ResidentDialog open={confirmacion !== null} busy={limpiando} onClose={() => setConfirmacion(null)} title="¿Limpiar tus notificaciones?">
        <p className="text-sm leading-relaxed text-slate-600">Se eliminará el historial de notificaciones de tu cuenta. Tus reportes, pagos y recordatorios se conservan.</p>
        {errorLimpieza && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{errorLimpieza}</p>}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <ResidentActionButton disabled={limpiando} onClick={() => setConfirmacion(null)}>Cancelar</ResidentActionButton>
          <ResidentActionButton tone="danger" icon={Trash2} loading={limpiando} onClick={confirmarLimpieza}>{limpiando ? 'Borrando…' : 'Borrar historial'}</ResidentActionButton>
        </div>
      </ResidentDialog>

      <div className="relative">
        <button
          onClick={() => setAbierto((prev) => !prev)}
          aria-label={`Notificaciones${noLeidas > 0 ? `, ${noLeidas} sin leer` : ""}`}
          className={`relative p-2 rounded-xl transition-colors
            ${abierto ? "bg-blue-50 text-blue-600" : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"}`}
        >
          <Bell className="w-5 h-5" />
          {noLeidas > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px]
              flex items-center justify-center
              text-[10px] font-bold text-white bg-blue-500
              rounded-full px-1 leading-none ring-2 ring-white">
              {noLeidas > 99 ? "99+" : noLeidas}
            </span>
          )}
        </button>

        {abierto && (
          <NotificacionesPanel
            notificaciones={notificaciones}
            noLeidas={noLeidas}
            cargando={cargando}
            error={error}
            onMarcarLeida={marcarLeida}
            onMarcarTodasLeidas={marcarTodasLeidas}
            onCerrar={() => setAbierto(false)}
            onNavegar={handleNavegar}
            onLimpiar={pedirLimpieza}
            limpiando={limpiando}
          />
        )}
      </div>
    </>
  );
}