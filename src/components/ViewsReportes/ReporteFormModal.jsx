import AsyncButton from "../AsyncButton";
import React, { useState, useEffect, useMemo } from "react";
import { X, FilePlus, Save, Loader2 } from "lucide-react";
import { getTiposReporte } from "../../services/authServiceTemp";
import { STORAGE_URL } from "../../config/index";

const validarImagen = (archivo) => {
  const MAX_SIZE = 2 * 1024 * 1024;
  const TIPOS = ["image/jpeg", "image/png", "image/webp"];
  if (!TIPOS.includes(archivo.type)) return "Solo JPG, PNG o WEBP";
  if (archivo.size > MAX_SIZE) return "La imagen no puede superar 2MB";
  return null;
};

const ReporteFormContent = ({
  isOpen,
  onClose,
  onSave,
  mode = "add",
  initialData,
  lotes = [], error = '', saving = false
}) => {
  const [tiposReporte, setTiposReporte] = useState([]);
  const [errorImagen, setErrorImagen] = useState("");
  const [form, setForm] = useState(() => ({
    titulo: initialData?.titulo || '', descripcion: initialData?.descripcion || '',
    ubicacion: initialData?.ubicacion || '', id_lote: initialData?.id_lote || '',
    id_tipo_reporte: initialData?.id_tipo_reporte || '', estatus: initialData?.estatus || 'abierto', imagen: null,
  }));
  const imagenPreview = useMemo(() => form.imagen ? URL.createObjectURL(form.imagen) : null, [form.imagen]);
  useEffect(() => () => { if (imagenPreview) URL.revokeObjectURL(imagenPreview); }, [imagenPreview]);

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

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const archivo = e.target.files[0];
    if (!archivo) return;
    const err = validarImagen(archivo);
    if (err) {
      setErrorImagen(err);
      e.target.value = "";
      return;
    }
    setErrorImagen("");
    setForm(prev => ({ ...prev, imagen: archivo }));
  };

  const handleSubmit = () => {
    const formData = new FormData();
    formData.append("titulo", form.titulo);
    formData.append("descripcion", form.descripcion);
    if (mode === 'add') formData.append('categoria', 'fraccionamiento');
    if (form.ubicacion) formData.append('ubicacion', form.ubicacion);
    formData.append("id_lote", form.id_lote);
    formData.append("id_tipo_reporte", form.id_tipo_reporte);
    formData.append("estatus", form.estatus);
    formData.append("fecha_reporte", new Date().toISOString().split("T")[0]);

    if (form.imagen) {
      formData.append("imagen", form.imagen);
    }

    return onSave(formData);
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
            {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-600">{error}</p>}
            <div><label className={labelClass}>¿Dónde está la falla?</label><input name="ubicacion" value={form.ubicacion} onChange={handleChange} className={inputClass} maxLength={300} placeholder="Ej. Entrada principal, junto a la caseta" /></div>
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

            <div>
              <label className={labelClass}>{isEdit && !initialData?.categoria ? 'Tipo de reporte anterior' : 'Tipo de falla (opcional)'}</label>
              <select
                name="id_tipo_reporte"
                value={form.id_tipo_reporte}
                onChange={handleChange}
                className={`${inputClass} cursor-pointer`}
              >
                <option value="">Seleccionar tipo...</option>
                {tiposReporte.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.nombre}{isEdit && !initialData?.categoria ? ` — Comisión: $${t.comision}` : ''}
                  </option>
                ))}
              </select>
              {isEdit && !initialData?.categoria && form.id_tipo_reporte && (
                <p className="text-xs text-blue-500 mt-1 ml-2">
                  Vence en {tiposReporte.find(t => t.id == form.id_tipo_reporte)?.dias_vencimiento} días al resolverse
                </p>
              )}
            </div>

            <div>
              <label className={labelClass}>Lote relacionado (opcional)</label>
              <select
                name="id_lote"
                value={form.id_lote}
                onChange={handleChange}
                className={`${inputClass} cursor-pointer`}
              >
                <option value="">Seleccionar lote</option>
                {lotes.map(lote => (
                  <option key={lote.id} value={lote.id}>
                    {lote.numero} - Manzana {lote.manzana}
                  </option>
                ))}
              </select>
            </div>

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
                <option value="resuelto">{isEdit && !initialData?.categoria ? 'Resuelto (reglas anteriores)' : 'Resuelto (sin cargo individual)'}</option>
                <option value="cerrado">Cerrado</option>
                <option value="cancelado">Cancelado</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Imagen</label>

              {isEdit && initialData?.imagen && !form.imagen && (
                <div className="mt-2 mb-2">
                  <p className="text-xs text-gray-400 mb-1 ml-1">Imagen actual:</p>
                  <img
                    src={`${STORAGE_URL}${initialData.imagen}`}
                    alt="Imagen actual"
                    className="w-24 h-24 object-cover rounded-xl border border-gray-200 cursor-pointer hover:opacity-80 transition"
                    onClick={() => window.open(`${STORAGE_URL}${initialData.imagen}`, "_blank")}
                  />
                </div>
              )}

              <div className="mt-2">
                <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-gray-300 rounded-2xl cursor-pointer bg-gray-50 hover:bg-blue-50 transition">
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageChange} className="hidden" />
                  {!imagenPreview && (
                    <div className="flex flex-col items-center justify-center text-gray-400">
                      <FilePlus size={28} />
                      <p className="text-sm mt-2">
                        {isEdit ? "Cambiar imagen" : "Haz clic o arrastra una imagen"}
                      </p>
                      <span className="text-xs text-gray-300">PNG, JPG, WEBP hasta 2MB</span>
                    </div>
                  )}
                  {imagenPreview && (
                    <img src={imagenPreview} className="w-full h-full object-cover rounded-2xl" alt="Preview" />
                  )}
                </label>
              </div>

              {errorImagen && <p className="text-red-500 text-xs mt-1 ml-1">{errorImagen}</p>}

              {form.imagen && (
                <button
                  type="button"
                  onClick={() => { setForm(prev => ({ ...prev, imagen: null })); setErrorImagen(""); }}
                  className="mt-2 text-xs text-red-500 hover:underline"
                >
                  Quitar imagen nueva
                </button>
              )}
            </div>
          </div>

          <AsyncButton loadingLabel="Guardando..."
            onClick={handleSubmit}
            disabled={saving || !!errorImagen}
            aria-busy={saving}
            className="cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 w-full bg-[#1632A6] hover:bg-[#1e40af] text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
          >
            {saving ? 'Guardando…' : isEdit ? "Actualizar Reporte" : "Guardar Reporte"}
            {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
          </AsyncButton>
        </div>
      </div>
    </div>
  );
};

export default function ReporteFormModal(props) { return props.isOpen ? <ReporteFormContent key={String(props.initialData?.id || 'nuevo') + props.mode} {...props} /> : null; }
