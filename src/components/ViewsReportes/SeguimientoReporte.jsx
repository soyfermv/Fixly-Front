import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Send, Loader2 } from "lucide-react";
import {
  getReporte,
  getSeguimientos,
  createSeguimiento,
} from "../../services/authServiceTemp"; // ajusta la ruta si tu archivo se llama distinto

const SeguimientoReporte = () => {
  const { id }   = useParams(); // 👈 lee el ID de la URL /reportes/seguimiento/:id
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

  const fetchData = async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);

      const [resReporte, resSeguimientos] = await Promise.all([
        getReporte(id),
        getSeguimientos(id),
      ]);

      setReporte(resReporte.data);
      setSeguimientos(resSeguimientos.data);

    } catch (error) {
      console.error("Error al cargar seguimiento:", error);
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  const handleAgregarFase = async () => {
    if (!nuevoComentario.trim()) return;
    try {
      setSaving(true);
      await createSeguimiento({
        id_reporte: id,
        comentario: nuevoComentario,
        estatus: nuevoEstatus,
      });
      setNuevoComentario("");
      setShowForm(false);
      await fetchData(false); // refresca el historial
    } catch (error) {
      console.error("Error al guardar fase:", error);
    } finally {
      setSaving(false);
    }
  };

  const getStatusStyles = (estatus) => {
    switch (estatus) {
      case "en_proceso": return "bg-orange-100 text-orange-600";
      case "resuelto":   return "bg-green-100 text-green-600";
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

  if (!reporte && !loading)
    return (
      <div className="w-full p-6 flex justify-center items-center min-h-screen bg-gray-100">
        <p className="text-red-400 text-lg">No se encontró el reporte.</p>
      </div>
    );

  return (
    <div className="relative w-full p-4 md:p-6 bg-gray-100 min-h-screen font-sans">

      {/* 🔥 LOADER GLOBAL */}
      {loading && (
        <div className="absolute inset-0 bg-white/70 backdrop-blur-sm flex flex-col items-center justify-center z-50">
          <Loader2 className="animate-spin text-[#1632A6]" size={32} />
          <span className="text-gray-500 font-medium">Cargando...</span>
        </div>
      )}

      {/* 🔥 LOADER GUARDANDO */}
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

      {/* Card */}
      <div className="bg-white rounded-[2rem] p-6 md:p-8 shadow-xl border border-gray-100 mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mb-6">
          <div className="flex-1">
            <h3 className="text-2xl font-bold text-gray-800 leading-tight">
              {reporte?.titulo}
            </h3>
            <p className="text-gray-500 mt-1 font-medium">
              {reporte?.fraccionamiento?.nombre ?? "—"}
              {reporte?.lote
                ? ` — Mza ${reporte.lote.manzana}, Lote ${reporte.lote.numero}`
                : ""}
            </p>
            <p className="text-gray-600 mt-4 leading-relaxed">
              {reporte?.descripcion}
            </p>
          </div>

          <span className={`px-6 py-2 rounded-full font-semibold ${getStatusStyles(reporte?.estatus)}`}>
            {reporte?.estatus}
          </span>
        </div>

        <p className="text-sm text-gray-400 font-medium border-t pt-4">
          Creado el {formatFecha(reporte?.fecha_reporte ?? reporte?.created_at)}
        </p>
      </div>

      {/* Historial */}
      <div className="bg-white rounded-[2rem] p-6 md:p-8 shadow-xl border border-gray-100">
        <div className="flex justify-between items-center mb-8 px-2">
          <h3 className="text-xl font-bold text-gray-800">
            Historial de seguimiento
          </h3>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="flex items-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-5 py-2.5 rounded-full font-semibold text-sm transition-all shadow-md"
          >
            <Plus size={16} />
            Agregar fase
          </button>
        </div>

        {/* Form */}
        {showForm && (
          <div className="mb-8 bg-blue-50 border border-blue-100 rounded-2xl p-5 space-y-3">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">
                Comentario / Acción
              </label>
              <textarea
                value={nuevoComentario}
                onChange={(e) => setNuevoComentario(e.target.value)}
                rows={3}
                className="w-full bg-white border border-gray-200 py-3 px-4 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 mt-1 text-gray-700"
                placeholder="Describe la acción realizada..."
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">
                Nuevo estatus
              </label>
              <select
                value={nuevoEstatus}
                onChange={(e) => setNuevoEstatus(e.target.value)}
                className="w-full bg-white border border-gray-200 py-3 px-4 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 mt-1 text-gray-700"
              >
                <option value="abierto">Abierto</option>
                <option value="en_proceso">En proceso</option>
                <option value="resuelto">Resuelto</option>
                <option value="cerrado">Cerrado</option>
                <option value="cancelado">Cancelado</option>
              </select>
            </div>
            <button
              onClick={handleAgregarFase}
              disabled={saving}
              className="flex items-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] disabled:opacity-50 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-all"
            >
              <Send size={15} />
              {saving ? "Guardando..." : "Guardar fase"}
            </button>
          </div>
        )}

        {/* Timeline */}
        {seguimientos.length === 0 ? (
          <p className="text-center text-gray-400 py-10">
            Sin historial aún.
          </p>
        ) : (
          <div className="space-y-0">
            {seguimientos.map((item, index) => (
              <div key={item.id} className="flex items-stretch gap-4 md:gap-6">
                <div className="flex flex-col items-center">
                  <div className="w-4 h-4 bg-[#1632A6] rounded-full ring-4 ring-blue-50 shadow-sm z-10" />
                  {index !== seguimientos.length - 1 && (
                    <div className="w-0.5 h-full bg-gray-200" />
                  )}
                </div>

                <div className="pb-8 w-full">
                  <div className="bg-gray-50 p-5 md:p-6 rounded-2xl w-full border border-transparent hover:border-gray-200 transition-colors">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-2">
                      <div className="flex items-center gap-3">
                        <p className="font-bold text-gray-700 whitespace-nowrap">
                          {item.usuario
                            ? `${item.usuario.nombre} ${item.usuario.apellido_paterno}`
                            : "Sistema"}
                        </p>
                        <span className={`px-3 py-0.5 rounded-full text-xs font-semibold ${getStatusStyles(item.estatus)}`}>
                          {item.estatus}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest whitespace-nowrap">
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