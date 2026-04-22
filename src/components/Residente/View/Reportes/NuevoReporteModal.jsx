import React, { useState, useEffect } from "react";
import { X, ClipboardList, Send } from "lucide-react";
import api from "../../../../services/Api";

const validarImagen = (archivo) => {
  const MAX_SIZE = 2 * 1024 * 1024;
  const TIPOS = ["image/jpeg", "image/png", "image/webp"];
  if (!TIPOS.includes(archivo.type)) return "Solo JPG, PNG o WEBP";
  if (archivo.size > MAX_SIZE) return "La imagen no puede superar 2MB";
  return null;
};

const NuevoReporteModal = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({ titulo: "", id_tipo_reporte: "", descripcion: "" });
  const [tiposReporte, setTiposReporte] = useState([]);
  const [imagen, setImagen] = useState(null);
  const [preview, setPreview] = useState(null);
  const [errorImagen, setErrorImagen] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const lote = JSON.parse(localStorage.getItem("lote"));

  useEffect(() => {
    if (!isOpen) return;
    setFormData({ titulo: "", id_tipo_reporte: "", descripcion: "" });
    setImagen(null);
    setPreview(null);
    setError("");
    api.get("/tipo-reporte")
      .then(res => setTiposReporte(res.data))
      .catch(() => setError("Error al cargar tipos de reporte"));
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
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

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const fd = new FormData();
      fd.append("id_lote", lote.id_lote);
      fd.append("id_tipo_reporte", Number(formData.id_tipo_reporte));
      fd.append("titulo", formData.titulo);
      fd.append("descripcion", formData.descripcion);
      fd.append("estatus", "abierto");
      fd.append("activo", 1);
      fd.append("fecha_reporte", new Date().toISOString().slice(0, 19).replace("T", " "));
      if (imagen) fd.append("imagen", imagen);

      await api.post("/reportes", fd);

      setFormData({ titulo: "", id_tipo_reporte: "", descripcion: "" });
      setImagen(null);
      setPreview(null);
      onSubmit();
      onClose();
  } catch (err) {
  console.log("status:", err.response?.status);
  console.log("data:", err.response?.data);
  console.log("message:", err.message);
  console.log("err completo:", err);
  setError("Error al enviar el reporte. Intenta de nuevo.");
} finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">

        <div className="bg-[#1e3a6e] p-6 text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-xl">
              <ClipboardList size={20} />
            </div>
            <h3 className="font-bold text-lg">Nuevo reporte</h3>
          </div>
          <button onClick={onClose} className="hover:bg-white/10 p-2 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="p-8 space-y-5 max-h-[80vh] overflow-y-auto">

          {error && <p className="text-red-500 text-sm text-center">{error}</p>}

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">
              Título del reporte
            </label>
            <input
              type="text"
              name="titulo"
              required
              value={formData.titulo}
              placeholder="Ej. Falla en luminaria"
              className="w-full px-5 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[#1e3a6e] outline-none text-gray-700"
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">
              Tipo de reporte
            </label>
            <select
              name="id_tipo_reporte"
              required
              value={formData.id_tipo_reporte}
              className="w-full px-5 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[#1e3a6e] outline-none text-gray-700 appearance-none cursor-pointer"
              onChange={handleChange}
            >
              <option value="">Selecciona un tipo...</option>
              {tiposReporte.map(tipo => (
                <option key={tipo.id} value={tipo.id}>{tipo.nombre}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">
              Descripción detallada
            </label>
            <textarea
              name="descripcion"
              required
              value={formData.descripcion}
              rows="4"
              placeholder="Describe lo ocurrido..."
              className="w-full px-5 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[#1e3a6e] outline-none text-gray-700 resize-none"
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">
              Imagen (opcional)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImagen}
              className="w-full px-5 py-3 bg-gray-50 rounded-2xl text-gray-700 text-sm"
            />
            {errorImagen && <p className="text-red-500 text-xs mt-1 ml-1">{errorImagen}</p>}
            {preview && (
              <div className="mt-3 relative w-24 h-24">
                <img
                  src={preview}
                  alt="Vista previa"
                  className="w-24 h-24 object-cover rounded-xl border border-gray-200"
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

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-[#1e3a6e] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#163266] active:scale-95 transition-all shadow-lg disabled:opacity-70"
            >
              <Send size={18} />
              {loading ? "Enviando..." : "Realizar"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border-2 border-gray-100 text-gray-500 py-4 rounded-2xl font-bold hover:bg-gray-50 active:scale-95 transition-all"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NuevoReporteModal;