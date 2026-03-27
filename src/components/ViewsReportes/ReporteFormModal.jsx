import React, { useState, useEffect } from "react";
import { X, FilePlus, Save, Loader2 } from "lucide-react"; // 👈 Agregué Loader2

const ReporteFormModal = ({
  isOpen,
  onClose,
  onSave,
  mode = "add",
  initialData,
  lotes = []
}) => {
  const [form, setForm] = useState({
    titulo: "",
    descripcion: "",
    id_lote: "",
    estatus: "abierto",
    imagen: null
  });

  // 1. Agregamos estado de carga local
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm({
        titulo: initialData?.titulo || "",
        descripcion: initialData?.descripcion || "",
        id_lote: initialData?.id_lote || "",
        estatus: initialData?.estatus || "abierto",
        imagen: null
      });
      setLoading(false); // Resetear loading al abrir
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    setForm(prev => ({ ...prev, imagen: e.target.files[0] }));
  };

  // 2. Función handleSubmit protegida
  const handleSubmit = async () => {
    if (loading) return; // Si ya está cargando, no hacer nada

    const formData = new FormData();
    formData.append("titulo", form.titulo);
    formData.append("descripcion", form.descripcion);
    formData.append("id_lote", form.id_lote);
    formData.append("estatus", form.estatus);
    formData.append("fecha_reporte", new Date().toISOString().split("T")[0]);

    if (form.imagen) {
      formData.append("imagen", form.imagen);
    }

    try {
      setLoading(true); // Bloquear el botón
      await onSave(formData); // Esperar a que el padre termine de guardar
    } catch (error) {
      console.error("Error al guardar:", error);
      setLoading(false); // Si falla, liberar el botón para reintentar
    }
  };

  const isEdit = mode === "edit";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-[2rem] p-8 relative w-[95%] max-w-md shadow-2xl border border-gray-100">
        
        <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 text-gray-400">
          <X size={20} />
        </button>

        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="bg-[#1632A6] text-white p-2 rounded-xl">
              <FilePlus size={20} />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 uppercase">
              {isEdit ? "Editar Reporte" : "Nuevo Reporte"}
            </h3>
          </div>

          <div className="space-y-4">
            {/* Título */}
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Título</label>
              <input type="text" name="titulo" value={form.titulo} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 mt-1" />
            </div>

            {/* Descripción */}
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Descripción</label>
              <textarea name="descripcion" value={form.descripcion} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 mt-1" />
            </div>

            {/* Lote */}
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Lote</label>
              <select name="id_lote" value={form.id_lote} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none mt-1">
                <option value="">Seleccionar lote</option>
                {lotes.map((lote) => (
                  <option key={lote.id} value={lote.id}>{lote.numero} - Manzana {lote.manzana}</option>
                ))}
              </select>
            </div>

            {/* Estatus */}
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Estatus</label>
              <select name="estatus" value={form.estatus} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl mt-1 text-sm">
                <option value="abierto">Abierto</option>
                <option value="en_proceso">En proceso</option>
                <option value="resuelto">Resuelto</option>
                <option value="cerrado">Cerrado</option>
                <option value="cancelado">Cancelado</option>
              </select>
            </div>

            {/* Imagen */}
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Imagen</label>
              <div className="mt-2">
                <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-gray-300 rounded-2xl cursor-pointer bg-gray-50 hover:bg-blue-50 transition">
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                  {!form.imagen && !initialData?.imagen_url && (
                    <div className="flex flex-col items-center text-gray-400">
                      <FilePlus size={28} />
                      <p className="text-sm mt-2 text-center">Haz clic para subir imagen</p>
                    </div>
                  )}
                  {form.imagen && <img src={URL.createObjectURL(form.imagen)} className="w-full h-full object-cover rounded-2xl" alt="Preview" />}
                  {!form.imagen && initialData?.imagen_url && <img src={initialData.imagen_url} className="w-full h-full object-cover rounded-2xl" alt="Existente" />}
                </label>
              </div>
            </div>
          </div>

          {/* 3. BOTÓN CON LOADING */}
          <button
            onClick={handleSubmit}
            disabled={loading} // Deshabilitar botón
            className="w-full bg-[#1632A6] hover:bg-[#1e40af] text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <>
                {isEdit ? "Actualizar Reporte" : "Guardar Reporte"}
                <Save size={18} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReporteFormModal;