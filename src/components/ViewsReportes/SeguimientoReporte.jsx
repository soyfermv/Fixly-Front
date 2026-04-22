import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Send } from "lucide-react";
import { getReporte, getSeguimientos } from "../../services/authServiceTemp";
import { STORAGE_URL } from "../../config/index";
import api from "../../services/Api";

const validarImagen = (archivo) => {
  const MAX_SIZE = 2 * 1024 * 1024;
  const TIPOS = ["image/jpeg", "image/png", "image/webp"];
  if (!TIPOS.includes(archivo.type)) return "Solo JPG, PNG o WEBP";
  if (archivo.size > MAX_SIZE) return "La imagen no puede superar 2MB";
  return null;
};

const SeguimientoReporte = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [reporte, setReporte] = useState(null);
  const [seguimientos, setSeguimientos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [nuevoComentario, setNuevoComentario] = useState("");
  const [nuevoEstatus, setNuevoEstatus] = useState("en_proceso");
  const [imagen, setImagen] = useState(null);
  const [preview, setPreview] = useState(null);
  const [errorImagen, setErrorImagen] = useState("");
  const [saving, setSaving] = useState(false);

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

  const handleImagen = (e) => {
    const archivo = e.target.files[0];
    if (!archivo) return;
    const err = validarImagen(archivo);
    if (err) {
      setErrorImagen(err);
      e.target.value = "";
      return;
    }
    setErrorImagen("");
    setImagen(archivo);
    setPreview(URL.createObjectURL(archivo));
  };

  const handleAgregarFase = async () => {
    if (!nuevoComentario.trim()) return;
    try {
      setSaving(true);
      const fd = new FormData();
      fd.append("id_reporte", id);
      fd.append("comentario", nuevoComentario);
      fd.append("estatus", nuevoEstatus);
      if (imagen) fd.append("imagen", imagen);

      await api.post("/seguimiento-reporte", fd, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      setNuevoComentario("");
      setNuevoEstatus("en_proceso");
      setImagen(null);
      setPreview(null);
      setShowForm(false);
      await fetchData();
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

  if (loading) return (
    <div className="w-full p-6 flex justify-center items-center min-h-screen bg-gray-100">
      <p className="text-gray-400 text-lg">Cargando reporte...</p>
    </div>
  );

  if (!reporte) return (
    <div className="w-full p-6 flex justify-center items-center min-h-screen bg-gray-100">
      <p className="text-red-400 text-lg">No se encontró el reporte.</p>
    </div>
  );

  return (
    <div className="relative z-50 w-full p-4 md:p-6 bg-gray-100 min-h-screen font-sans">

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition font-medium group"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span>Volver</span>
        </button>
        <h2 className="text-3xl font-bold text-gray-800">Seguimiento del Reporte</h2>
      </div>

      {/* Info del reporte */}
      <div className="bg-white rounded-[2rem] p-6 md:p-8 shadow-xl border border-gray-100 mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mb-6">
          <div className="flex-1">
            <h3 className="text-2xl font-bold text-gray-800">{reporte.titulo}</h3>
            <p className="text-gray-500 mt-1 font-medium">
              {reporte.fraccionamiento?.nombre ?? "—"}
              {reporte.lote ? ` — Mza ${reporte.lote.manzana}, Lote ${reporte.lote.numero}` : ""}
            </p>
            <p className="text-gray-600 mt-4 leading-relaxed">{reporte.descripcion}</p>

            {/* Imagen del reporte original */}
            {reporte.imagen && (
              <div className="mt-4">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
                  Imagen del reporte
                </p>
                <img
                  src={`${STORAGE_URL}${reporte.imagen}`}
                  alt="Imagen del reporte"
                  className="w-32 h-32 object-cover rounded-xl border border-gray-200 cursor-pointer hover:opacity-80 transition"
                  onClick={() => window.open(`${STORAGE_URL}${reporte.imagen}`, "_blank")}
                />
              </div>
            )}
          </div>
          <span className={`px-6 py-2 rounded-full font-semibold whitespace-nowrap shadow-sm ${getStatusStyles(reporte.estatus)}`}>
            {reporte.estatus}
          </span>
        </div>
        <p className="text-sm text-gray-400 font-medium border-t border-gray-50 pt-4">
          Creado el {formatFecha(reporte.fecha_reporte ?? reporte.created_at)}
        </p>
      </div>

      {/* Historial */}
      <div className="bg-white rounded-[2rem] p-6 md:p-8 shadow-xl border border-gray-100">
        <div className="flex justify-between items-center mb-8 px-2">
          <h3 className="text-xl font-bold text-gray-800">Historial de seguimiento</h3>
          <button
            onClick={() => setShowForm(v => !v)}
            className="flex items-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-5 py-2.5 rounded-full font-semibold text-sm transition-all shadow-md"
          >
            <Plus size={16} />
            Agregar fase
          </button>
        </div>

        {/* Formulario nueva fase */}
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
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">
                Imagen (opcional)
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImagen}
                className="w-full bg-white border border-gray-200 py-3 px-4 rounded-xl mt-1 text-sm"
              />
              {errorImagen && <p className="text-red-500 text-xs mt-1 ml-1">{errorImagen}</p>}
              {preview && (
                <div className="mt-2 relative w-20 h-20">
                  <img
                    src={preview}
                    alt="Vista previa"
                    className="w-20 h-20 object-cover rounded-xl border border-gray-200"
                  />
                  <button
                    type="button"
                    onClick={() => { setImagen(null); setPreview(null); }}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                  >
                    ×
                  </button>
                </div>
              )}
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
          <p className="text-center text-gray-400 py-10">Sin historial de seguimiento aún.</p>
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
                        <p className="font-bold text-gray-700">
                          {item.usuario
                            ? `${item.usuario.nombre} ${item.usuario.apellido_paterno}`
                            : "Sistema"}
                        </p>
                        <span className={`px-3 py-0.5 rounded-full text-xs font-semibold ${getStatusStyles(item.estatus)}`}>
                          {item.estatus}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
                        {formatFecha(item.fecha_actualizacion ?? item.created_at)}
                      </p>
                    </div>

                    <p className="text-gray-600 font-medium leading-relaxed">{item.comentario}</p>

                    {/* Imagen del seguimiento */}
                    {item.imagen && (
                      <div className="mt-3">
                        <img
                          src={`${STORAGE_URL}${item.imagen}`}
                          alt="Imagen del seguimiento"
                          className="w-24 h-24 object-cover rounded-xl border border-gray-200 cursor-pointer hover:opacity-80 transition"
                          onClick={() => window.open(`${STORAGE_URL}${item.imagen}`, "_blank")}
                        />
                      </div>
                    )}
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