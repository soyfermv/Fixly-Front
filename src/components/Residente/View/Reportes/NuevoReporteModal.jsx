import React, { useState, useEffect } from "react";
import { X, ClipboardList, Send, Image as ImageIcon, Loader2 } from "lucide-react";
import api from "../../../../services/Api";

const NuevoReporteModal = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    titulo: "",
    id_tipo_reporte: "",
    descripcion: "",
    imagen: null // Estado para el archivo de imagen
  });
  const [tiposReporte, setTiposReporte] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    
    setError(""); 
    api.get("/tipo-reporte")
      .then(res => setTiposReporte(res.data))
      .catch(() => setError("Error al cargar tipos de reporte"));
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFormData({ ...formData, imagen: e.target.files[0] });
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const loteData = JSON.parse(localStorage.getItem("lote"));
    const usuarioData = JSON.parse(localStorage.getItem("usuario"));

    if (!loteData) {
      setError("No se encontró información del lote. Reintenta iniciando sesión.");
      setLoading(false);
      return;
    }

    // Importante: Usamos FormData para enviar el archivo al backend
    const dataToSend = new FormData();
    dataToSend.append("id_lote", loteData.id_lote || loteData.id);
    dataToSend.append("id_usuario", usuarioData?.id);
    dataToSend.append("id_tipo_reporte", Number(formData.id_tipo_reporte));
    dataToSend.append("titulo", formData.titulo);
    dataToSend.append("descripcion", formData.descripcion);
    dataToSend.append("estatus", "abierto");
    dataToSend.append("activo", 1);
    dataToSend.append("fecha_reporte", new Date().toISOString().slice(0, 19).replace('T', ' '));
    
    if (formData.imagen) {
      dataToSend.append("imagen", formData.imagen);
    }

    try {
      // Agregamos el header multipart/form-data para que Laravel procese la imagen
      await api.post("/reportes", dataToSend, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      if (onSubmit) onSubmit();
      onClose();
      setFormData({ titulo: "", id_tipo_reporte: "", descripcion: "", imagen: null });
      
    } catch (err) {
      console.error("Error en el post:", err);
      setError("Error al enviar el reporte. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300 max-h-[90vh] overflow-y-auto">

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

        <form onSubmit={handleFormSubmit} className="p-8 space-y-5">

          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-2 rounded-xl text-sm text-center">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">
              Título del reporte
            </label>
            <input
              type="text"
              name="titulo"
              value={formData.titulo}
              required
              disabled={loading}
              placeholder="Ej. Falla en luminaria"
              className="w-full px-5 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[#1e3a6e] outline-none text-gray-700 disabled:opacity-50"
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">
              Tipo de reporte
            </label>
            <select
              name="id_tipo_reporte"
              value={formData.id_tipo_reporte}
              required
              disabled={loading}
              className="w-full px-5 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[#1e3a6e] outline-none text-gray-700 cursor-pointer disabled:opacity-50 appearance-none"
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
              value={formData.descripcion}
              required
              disabled={loading}
              rows="3"
              placeholder="Describe lo ocurrido..."
              className="w-full px-5 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[#1e3a6e] outline-none text-gray-700 resize-none disabled:opacity-50"
              onChange={handleChange}
            />
          </div>

          {/* SECCIÓN DE IMAGEN */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">
              Evidencia (Opcional)
            </label>
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-200 rounded-[2rem] cursor-pointer bg-gray-50 hover:bg-blue-50 transition-all overflow-hidden relative">
              <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" disabled={loading} />
              
              {formData.imagen ? (
                <img 
                  src={URL.createObjectURL(formData.imagen)} 
                  className="w-full h-full object-cover" 
                  alt="Preview"
                />
              ) : (
                <div className="flex flex-col items-center text-gray-400 gap-1">
                  <ImageIcon size={24} />
                  <span className="text-[10px] font-bold uppercase">Adjuntar foto</span>
                </div>
              )}
            </label>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-[#1e3a6e] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#163266] active:scale-95 transition-all shadow-lg disabled:opacity-70 disabled:scale-100"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  <span>Enviando...</span>
                </>
              ) : (
                <>
                  <Send size={18} />
                  <span>Realizar</span>
                </>
              )}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={onClose}
              className="flex-1 border-2 border-gray-100 text-gray-500 py-4 rounded-2xl font-bold hover:bg-gray-50 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100"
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