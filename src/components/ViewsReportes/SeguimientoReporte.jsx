import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Send, Loader2 } from "lucide-react";
// Servicios
import {
  getReporte,
  getSeguimientos,
  createSeguimiento,
} from "../../services/authServiceTemp";

const SeguimientoReporte = () => {
  const { id } = useParams(); 
  const navigate = useNavigate();

  const [reporte, setReporte]           = useState(null);
  const [seguimientos, setSeguimientos] = useState([]);
  const [loading, setLoading]           = useState(true);

  // Nueva fase
  const [showForm, setShowForm]               = useState(false);
  const [nuevoComentario, setNuevoComentario] = useState("");
  const [nuevoEstatus, setNuevoEstatus]       = useState("en_proceso");
  const [saving, setSaving]                   = useState(false);

  useEffect(() => {
    if (id) fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [resReporte, resSeguimientos] = await Promise.all([
        getReporte(id),
        getSeguimientos(id),
      ]);
      setReporte(resReporte.data);
      setSeguimientos(resSeguimientos.data);
    } catch (error) {
      console.error("Error al cargar seguimiento:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAgregarFase = async () => {
    if (!nuevoComentario.trim()) return;
    try {
      setSaving(true);
      // 🚀 Al enviar 'resuelto', el Backend que fusionamos antes generará el cargo
      await createSeguimiento({
        id_reporte: id,
        comentario: nuevoComentario,
        estatus:    nuevoEstatus,
      });
      setNuevoComentario("");
      setShowForm(false);
      await fetchData(false); // Refresco suave sin loader de pantalla completa
    } catch (error) {
      console.error("Error al guardar fase de seguimiento:", error);
    } finally {
      setSaving(false);
    }
  };

  const getStatusStyles = (estatus) => {
    switch (estatus?.toLowerCase()) {
      case "en_proceso": return "bg-orange-100 text-orange-600";
      case "resuelto":   return "bg-green-100 text-green-600 shadow-sm border border-green-200";
      case "abierto":    return "bg-blue-100 text-blue-600";
      case "cerrado":    return "bg-gray-200 text-gray-600";
      case "cancelado":  return "bg-red-100 text-red-600";
      default:           return "bg-gray-100 text-gray-600";
    }
  };

  const formatFecha = (fecha) => {
    if (!fecha) return "—";
    return new Date(fecha).toLocaleDateString("es-MX", {
      day: "2-digit", month: "long", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  };

  if (loading)
    return (
      <div className="w-full p-6 flex justify-center items-center min-h-screen bg-gray-100">
        <p className="text-gray-400 text-lg">Cargando reporte...</p>
      </div>
    );

  if (!reporte)
    return (
      <div className="w-full p-6 flex justify-center items-center min-h-screen bg-gray-100">
        <p className="text-red-400 text-lg font-medium">No se encontró el reporte solicitado.</p>
      </div>
    );

  return (
    <div className="relative w-full p-4 md:p-6 bg-gray-100 min-h-screen font-sans">

      {/* 🚀 Mantenido de V1: Loader global y Loader de guardado */}
      {loading && (
        <div className="absolute inset-0 bg-white/70 backdrop-blur-sm flex flex-col items-center justify-center z-50">
          <Loader2 className="animate-spin text-[#1632A6]" size={32} />
          <span className="text-gray-500 font-medium mt-2">Cargando historial...</span>
        </div>
      )}

      {saving && (
        <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] flex items-center justify-center z-50">
          <Loader2 className="animate-spin text-[#1632A6]" size={28} />
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition font-medium group"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span className="whitespace-nowrap">Volver</span>
        </button>
        <h2 className="text-3xl font-bold text-gray-800 text-right">
          Seguimiento del Reporte
        </h2>
      </div>

      {/* Card Principal - Info del Reporte */}
      <div className="bg-white rounded-[2rem] p-6 md:p-8 shadow-xl border border-gray-100 mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mb-6">
          <div className="flex-1">
            <h3 className="text-2xl font-bold text-gray-800 leading-tight">
              {reporte.titulo}
            </h3>
            <p className="text-gray-500 mt-1 font-medium">
              {reporte.fraccionamiento?.nombre ?? "—"}
              {reporte.lote ? ` — Mza ${reporte.lote.manzana}, Lote ${reporte.lote.numero}` : ""}
            </p>
            <div className="bg-gray-50 p-4 rounded-2xl mt-4 border border-gray-100">
                <p className="text-gray-600 leading-relaxed italic">
                    "{reporte?.descripcion}"
                </p>
            </div>
          </div>

          <span className={`px-6 py-2 rounded-full font-bold uppercase text-xs tracking-wider shadow-sm ${getStatusStyles(reporte?.estatus)}`}>
            {reporte?.estatus}
          </span>
        </div>

        <p className="text-sm text-gray-400 font-medium border-t pt-4">
          Reportado el {formatFecha(reporte?.fecha_reporte ?? reporte?.created_at)}
        </p>
      </div>

      {/* Sección de Historial */}
      <div className="bg-white rounded-[2rem] p-6 md:p-8 shadow-xl border border-gray-100">
        <div className="flex justify-between items-center mb-8 px-2">
          <h3 className="text-xl font-bold text-gray-800 tracking-tight">
            Línea de tiempo
          </h3>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="flex items-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-5 py-2.5 rounded-full font-semibold text-sm transition-all shadow-md active:scale-95"
          >
            <Plus size={16} />
            {showForm ? "Cancelar" : "Agregar fase"}
          </button>
        </div>

        {/* Formulario Nueva Fase */}
        {showForm && (
          <div className="mb-8 bg-blue-50 border border-blue-100 rounded-3xl p-6 space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">
                Comentario / Acción realizada
              </label>
              <textarea
                value={nuevoComentario}
                onChange={(e) => setNuevoComentario(e.target.value)}
                rows={3}
                className="w-full bg-white border border-gray-200 py-3 px-4 rounded-xl outline-none focus:ring-2 focus:ring-blue-200 mt-1 text-gray-700"
                placeholder="Ej. Se envió al técnico a revisar la bomba..."
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">
                Actualizar estatus a:
              </label>
              <select
                value={nuevoEstatus}
                onChange={(e) => setNuevoEstatus(e.target.value)}
                className="w-full bg-white border border-gray-200 py-3 px-4 rounded-xl outline-none focus:ring-2 focus:ring-blue-200 mt-1 text-gray-700 font-semibold cursor-pointer"
              >
                <option value="abierto">Abierto</option>
                <option value="en_proceso">En proceso</option>
                <option value="resuelto">Resuelto (Generará cargo automático)</option>
                <option value="cerrado">Cerrado</option>
                <option value="cancelado">Cancelado</option>
              </select>
            </div>
            <button
              onClick={handleAgregarFase}
              disabled={saving || !nuevoComentario.trim()}
              className="flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] disabled:bg-gray-300 text-white w-full sm:w-auto px-8 py-3 rounded-xl font-bold text-sm transition-all shadow-lg"
            >
              {saving ? <Loader2 className="animate-spin" size={18} /> : <Send size={15} />}
              {saving ? "Guardando..." : "Publicar actualización"}
            </button>
          </div>
        )}

        {/* Timeline Visual */}
        {seguimientos.length === 0 ? (
          <div className="flex flex-col items-center py-10 text-gray-400">
            <p className="font-medium">Sin historial registrado aún.</p>
          </div>
        ) : (
          <div className="space-y-0">
            {seguimientos.map((item, index) => (
              <div key={item.id} className="flex items-stretch gap-4 md:gap-6 group">
                <div className="flex flex-col items-center">
                  <div className={`w-4 h-4 rounded-full ring-4 ring-white shadow-sm z-10 transition-colors ${item.estatus === 'resuelto' ? 'bg-green-500' : 'bg-[#1632A6]'}`} />
                  {index !== seguimientos.length - 1 && (
                    <div className="w-0.5 h-full bg-gray-100 group-hover:bg-blue-100 transition-colors" />
                  )}
                </div>

                <div className="pb-8 w-full">
                  <div className="bg-gray-50 p-5 md:p-6 rounded-2xl w-full border border-transparent hover:border-gray-200 hover:bg-white transition-all shadow-sm hover:shadow-md">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
                      <div className="flex items-center gap-3">
                        <p className="font-bold text-gray-800">
                          {item.usuario
                            ? `${item.usuario.nombre} ${item.usuario.apellido_paterno}`
                            : "Sistema"}
                        </p>
                        <span className={`px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${getStatusStyles(item.estatus)}`}>
                          {item.estatus}
                        </span>
                      </div>
                      <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                        {formatFecha(item.fecha_actualizacion ?? item.created_at)}
                      </p>
                    </div>
                    <p className="text-gray-600 font-medium leading-relaxed">
                      {item.comentario}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SeguimientoReporte;