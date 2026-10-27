import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, ShieldCheck, ImageIcon } from "lucide-react";
import api from "../../../../services/Api";
import { categoriaSolicitud, estadoSolicitud } from './solicitudesUtils';

const SeguimientoReporteResidente = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [reporte, setReporte] = useState(null);
  const [seguimientos, setSeguimientos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [imagenAmpliada, setImagenAmpliada] = useState(null);

  const fetchData = useCallback(async () => {
      try {
        setLoading(true);
        const [resRepo, resSeg] = await Promise.all([
          api.get(`/reportes/${id}`),
          api.get(`/seguimiento-reporte?id_reporte=${id}`)
        ]);
        setReporte(resRepo.data);
        const filtrados = Array.isArray(resSeg.data)
          ? resSeg.data.filter(s => Number(s.id_reporte) === Number(id))
          : [];
        setSeguimientos(filtrados.reverse());
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
  }, [id]);
  useEffect(() => { fetchData(); }, [fetchData]);

  const getStatusStyles = (estatus) => {
    const s = estatus?.toLowerCase().replace(/\s+/g, '_');
    switch (s) {
      case "en_proceso": return { badge: "bg-orange-100 text-orange-600", dot: "bg-orange-400" };
      case "resuelto":   return { badge: "bg-green-100 text-green-600",  dot: "bg-green-400" };
      case "abierto":    return { badge: "bg-blue-100 text-blue-600",    dot: "bg-blue-400" };
      case "cerrado":    return { badge: "bg-gray-100 text-gray-500",    dot: "bg-gray-400" };
      case "cancelado":  return { badge: "bg-red-100 text-red-500",      dot: "bg-red-400" };
      default:           return { badge: "bg-gray-100 text-gray-500",    dot: "bg-gray-300" };
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20 gap-3">
      <div className="w-8 h-8 border-4 border-[#1e3a6e] border-t-transparent rounded-full animate-spin" />
      <p className="text-gray-400 text-sm">Cargando historial...</p>
    </div>
  );

  if (!reporte) return <div className="rounded-2xl bg-white p-8 text-center"><p className="mb-5 text-slate-500">Esta solicitud no está disponible o no se pudo cargar.</p><button type="button" className="cursor-pointer rounded-xl bg-blue-600 px-5 py-3 text-white" onClick={() => navigate('/residente/reportes')}>Volver a mis solicitudes</button></div>;

  const statusStyles = getStatusStyles(reporte?.estatus);

  return (
    <>
      {/* Modal imagen ampliada */}
      {imagenAmpliada && (
        <div
          className="fixed inset-0 z-[200] bg-black/80 flex items-center justify-center p-4"
          onClick={() => setImagenAmpliada(null)}
        >
          <img
            src={imagenAmpliada}
            alt="Imagen ampliada"
            className="max-w-full max-h-[90vh] object-contain rounded-2xl shadow-2xl"
          />
          <button
            className="absolute top-4 right-4 bg-white/20 text-white px-4 py-2 rounded-full text-sm font-bold hover:bg-white/30 transition"
            onClick={() => setImagenAmpliada(null)}
          >
            Cerrar
          </button>
        </div>
      )}

      <div className="flex flex-col gap-6 animate-in slide-in-from-bottom-4 duration-500">

        {/* Botón volver */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors w-fit group"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span className="font-semibold text-sm">Volver a mis reportes</span>
        </button>

        {/* Card del reporte */}
        <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100">
          
          {/* Header */}
          <div className="flex justify-between items-start mb-6 gap-4">
            <div className="space-y-1 flex-1">
              <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">
                {categoriaSolicitud(reporte?.categoria)} · Ticket #{String(id).padStart(3, '0')}
              </p>
              <h2 className="text-2xl font-bold text-gray-800 leading-tight">
                {reporte?.titulo}
              </h2>
              {reporte?.tipoReporte && (
                <p className="text-xs text-gray-400 font-medium">
                  {reporte.tipoReporte.nombre}
                </p>
              )}
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-wider ${statusStyles.badge}`}>
                {estadoSolicitud(reporte)}
              </span>
              <p className="text-[10px] text-gray-400 font-bold">
                {new Date(reporte?.fecha_reporte || reporte?.created_at).toLocaleDateString("es-MX", {
                  day: "2-digit", month: "long", year: "numeric"
                })}
              </p>
            </div>
          </div>

          {/* Descripción */}
          <div className="bg-gray-50 rounded-2xl p-5">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
              Descripción
            </p>
            <p className="text-gray-600 text-sm leading-relaxed">
              {reporte?.descripcion}
            </p>
          </div>

          {reporte?.ubicacion && <p className="mt-4 text-sm text-slate-600"><strong>Ubicación:</strong> {reporte.ubicacion}</p>}
          {reporte?.horario_preferido && <p className="mt-2 text-sm text-slate-600"><strong>Horario preferido:</strong> {reporte.horario_preferido}</p>}
          {/* Imagen del reporte */}
          {reporte?.imagen && (
            <div className="mt-4">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1">
                <ImageIcon size={12} />
                Imagen adjunta
              </p>
              <img
                src={reporte.imagen}
                alt="Imagen del reporte"
                className="w-28 h-28 object-cover rounded-2xl border border-gray-200 cursor-pointer hover:opacity-80 hover:scale-105 transition-all shadow-sm"
                onClick={() => setImagenAmpliada(reporte.imagen)}
              />
              <p className="text-[10px] text-gray-400 mt-1 ml-1">Toca para ampliar</p>
            </div>
          )}
        </div>
        {/* Seguimientos */}
        <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
            <ShieldCheck size={20} className="text-[#1e3a6e]" />
            Actualizaciones de administración
          </h3>

          {seguimientos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 gap-3 border-2 border-dashed border-gray-100 rounded-3xl">
              <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center">
                <ShieldCheck size={20} className="text-blue-300" />
              </div>
              <p className="text-gray-400 text-sm text-center italic px-4">
                Tu reporte ha sido recibido y está en espera de revisión.
              </p>
              <p className="text-[10px] text-gray-300 uppercase tracking-widest">
                Te notificaremos cuando haya novedades
              </p>
            </div>
          ) : (
            <div className="relative">
              {/* Línea vertical */}
              <div className="absolute left-[7px] top-3 bottom-3 w-0.5 bg-gray-100" />

              <div className="space-y-6">
                {seguimientos.map((seg) => {
                  const segStyles = getStatusStyles(seg.estatus);
                  return (
                    <div key={seg.id} className="relative pl-8 group">

                      {/* Dot */}
                      <div className={`absolute left-0 top-3 w-4 h-4 rounded-full border-4 border-white shadow-sm z-10 transition-transform group-hover:scale-125 ${segStyles.dot}`} />

                      {/* Card del seguimiento */}
                      <div className="bg-gray-50 hover:bg-white border border-gray-100 hover:border-gray-200 hover:shadow-md p-5 rounded-3xl transition-all duration-200 space-y-3">

                        {/* Header del seguimiento */}
                        <div className="flex justify-between items-center gap-2">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-[#1e3a6e] flex items-center justify-center">
                              <ShieldCheck size={12} className="text-white" />
                            </div>
                            <span className="text-xs font-bold text-[#1e3a6e] uppercase tracking-wider">
                              Administración
                            </span>
                          </div>
                          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest whitespace-nowrap">
                            {new Date(seg.created_at).toLocaleDateString("es-MX", {
                              day: "2-digit", month: "short", year: "numeric"
                            })}
                          </span>
                        </div>

                        {/* Comentario */}
                        <p className="text-gray-600 text-sm leading-relaxed pl-1">
                          {seg.comentario}
                        </p>

                        {/* Imagen del seguimiento */}
                        {seg.imagen && (
                          <div>
                            <img
                              src={seg.imagen}
                              alt="Imagen del seguimiento"
                              className="w-24 h-24 object-cover rounded-2xl border border-gray-200 cursor-pointer hover:opacity-80 hover:scale-105 transition-all shadow-sm"
                              onClick={() => setImagenAmpliada(seg.imagen)}
                            />
                            <p className="text-[10px] text-gray-400 mt-1">Toca para ampliar</p>
                          </div>
                        )}

                        {/* Badge estatus */}
                        <div className={`w-fit px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${segStyles.badge}`}>
                          Estado actualizado: {seg.estatus?.replace('_', ' ')}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default SeguimientoReporteResidente;
