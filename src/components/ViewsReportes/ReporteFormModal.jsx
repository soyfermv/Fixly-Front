import React, { useState, useEffect } from "react";
import { X, FilePlus, Save } from "lucide-react";
// 🚀 Rescatado de V2: Servicio para tipos de reporte
import { getTiposReporte } from "../../services/authServiceTemp";

const ReporteFormModal = ({
  isOpen,
  onClose,
  onSave,
  mode = "add",
  initialData,
  lotes = []
}) => {
  const [tiposReporte, setTiposReporte] = useState([]); // 🚀 Rescatado de V2
  const [form, setForm] = useState({
    titulo: "",
    descripcion: "",
    id_lote: "",
    id_tipo_reporte: "", // 🚀 Rescatado de V2
    estatus: "abierto",
    imagen: null
  });

  // 🚀 Rescatado de V2: Cargar categorías de reportes al montar
  useEffect(() => {
    const fetchTipos = async () => {
      try {
        const res = await getTiposReporte();
        setTiposReporte(res.data);
      } catch (error) {
        console.error("Error cargando tipos de reporte:", error);
      }
    };
    if (isOpen) fetchTipos();
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setForm({
        titulo: initialData?.titulo || "",
        descripcion: initialData?.descripcion || "",
        id_lote: initialData?.id_lote || "",
        id_tipo_reporte: initialData?.id_tipo_reporte || "", // 🚀 Sincronizado V2
        estatus: initialData?.estatus || "abierto",
        imagen: null
      });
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

  const handleSubmit = () => {
    const formData = new FormData();
    formData.append("titulo", form.titulo);
    formData.append("descripcion", form.descripcion);
    formData.append("id_lote", form.id_lote);
    formData.append("id_tipo_reporte", form.id_tipo_reporte); // 🚀 Inyectado V2
    formData.append("estatus", form.estatus);
    formData.append("fecha_reporte", new Date().toISOString().split("T")[0]);

    if (form.imagen) {
      formData.append("imagen", form.imagen);
    }

    onSave(formData);
  };

  const isEdit = mode === "edit";
  const inputClass = "w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 mt-1";
  const labelClass = "text-xs font-bold text-gray-400 uppercase ml-2";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-[2rem] p-8 relative w-[95%] max-w-md shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto">

        <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition text-gray-400">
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
            {/* TITULO */}
            <div>
              <label className={labelClass}>Título</label>
              <input
                type="text"
                name="titulo"
                value={form.titulo}
                onChange={handleChange}
                className={inputClass}
                placeholder="Ej. Falla eléctrica"
              />
            </div>

            {/* DESCRIPCIÓN */}
            <div>
              <label className={labelClass}>Descripción</label>
              <textarea
                name="descripcion"
                value={form.descripcion}
                onChange={handleChange}
                className={`${inputClass} resize-none`}
                placeholder="Describe el problema..."
              />
            </div>

            {/* 🚀 TIPO DE REPORTE (Rescatado de V2) */}
            <div>
              <label className={labelClass}>Tipo de reporte (Categoría)</label>
              <select
                name="id_tipo_reporte"
                value={form.id_tipo_reporte}
                onChange={handleChange}
                className={`${inputClass} cursor-pointer`}
              >
                <option value="">Seleccionar tipo...</option>
                {tiposReporte.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.nombre} — Comisión: ${t.comision}
                  </option>
                ))}
              </select>
              {form.id_tipo_reporte && (
                <p className="text-[10px] text-blue-500 font-bold mt-1 ml-2 uppercase tracking-tight">
                   Genera cargo con {tiposReporte.find(t => t.id == form.id_tipo_reporte)?.dias_vencimiento} días de gracia
                </p>
              )}
            </div>

            {/* LOTE */}
            <div>
              <label className={labelClass}>Ubicación (Lote)</label>
              <select
                name="id_lote"
                value={form.id_lote}
                onChange={handleChange}
                className={`${inputClass} cursor-pointer`}
              >
                <option value="">Seleccionar lote</option>
                {lotes.map((lote) => (
                  <option key={lote.id} value={lote.id}>
                    {lote.numero} - Manzana {lote.manzana}
                  </option>
                ))}
              </select>
            </div>

            {/* ESTATUS */}
            <div>
              <label className={labelClass}>Estatus actual</label>
              <select
                name="estatus"
                value={form.estatus}
                onChange={handleChange}
                className={`${inputClass} cursor-pointer font-semibold`}
              >
                <option value="abierto">Abierto</option>
                <option value="en_proceso">En proceso</option>
                <option value="resuelto">Resuelto (Generará cargo)</option>
                <option value="cerrado">Cerrado</option>
                <option value="cancelado">Cancelado</option>
              </select>
            </div>

            {/* IMAGEN (Mantenido de V1) */}
            <div>
              <label className={labelClass}>Imagen del reporte</label>
              <div className="mt-2">
                <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-gray-300 rounded-2xl cursor-pointer bg-gray-50 hover:bg-blue-50 transition">
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                  {!form.imagen && !initialData?.imagen_url && (
                    <div className="flex flex-col items-center justify-center text-gray-400">
                      <FilePlus size={28} />
                      <p className="text-sm mt-2 font-medium">Subir foto</p>
                    </div>
                  )}
                  {form.imagen && (
                    <img src={URL.createObjectURL(form.imagen)} className="w-full h-full object-cover rounded-2xl" alt="Preview" />
                  )}
                  {!form.imagen && initialData?.imagen_url && (
                    <img src={initialData.imagen_url} className="w-full h-full object-cover rounded-2xl" alt="Existente" />
                  )}
                </label>
              </div>
              {form.imagen && (
                <button type="button" onClick={() => setForm(prev => ({ ...prev, imagen: null }))} className="mt-2 text-xs text-red-500 font-bold ml-2">
                  Quitar imagen
                </button>
              )}
            </div>
          </div>

          <button
            onClick={handleSubmit}
            className="w-full bg-[#1632A6] hover:bg-[#1e40af] text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
          >
            {isEdit ? "Actualizar Reporte" : "Guardar Reporte"}
            <Save size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReporteFormModal;