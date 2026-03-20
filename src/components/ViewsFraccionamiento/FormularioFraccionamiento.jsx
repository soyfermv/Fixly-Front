import React, { useState, useEffect } from "react";
import { Save, Building2, Pencil } from "lucide-react";
import { getFraccionamiento, updateFraccionamiento } from "../../services/authServiceTemp";

const Fraccionamiento = ({ onGuardar, isModal = false }) => {

  const [form, setForm] = useState({
    nombre:            "",
    calle:             "",
    num_exterior:      "",
    estado:            "",
    municipio:         "",
    colonia:           "",
    codigo_postal:     "",
    telefono_contacto: "",
    email_contacto:    "",
    id_plan:           "",
    activo:            true,
  });

  const [editando, setEditando] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    getFraccionamiento()
      .then(res => setForm({
        nombre:            res.data.nombre            || "",
        calle:             res.data.calle             || "",
        num_exterior:      res.data.num_exterior      || "",
        estado:            res.data.estado            || "",
        municipio:         res.data.municipio         || "",
        colonia:           res.data.colonia           || "",
        codigo_postal:     res.data.codigo_postal     || "",
        telefono_contacto: res.data.telefono_contacto || "",
        email_contacto:    res.data.email_contacto    || "",
        id_plan:           res.data.id_plan           || "",
        activo:            res.data.activo            ?? true,
      }))
      .catch(err => console.error(err));
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handleSave = async () => {
    setLoading(true);
    setMensaje("");
    try {
      await updateFraccionamiento(form);
      setMensaje("Cambios guardados correctamente");
      setEditando(false);
      if (onGuardar) onGuardar();
    } catch (err) {
      setMensaje("Error al guardar los cambios");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (disabled) =>
    `w-full py-2.5 px-4 rounded-xl outline-none text-gray-700 text-sm transition mt-1 border
    ${disabled
      ? "bg-gray-100 border-gray-100 text-gray-400 cursor-not-allowed"
      : "bg-gray-50 border-gray-200 focus:border-[#1632A6] focus:ring-2 focus:ring-[#1632A6]/10"
    }`;

  const labelClass = "text-xs font-semibold text-gray-400 uppercase tracking-wide";

  const sectionTitle = (title) => (
    <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4 pb-2 border-b border-gray-100">
      {title}
    </p>
  );

  return (
    <div className="w-full p-6">

      {!isModal && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-5 mb-4 flex items-center gap-4">
          <div className="bg-[#1632A6] text-white p-3 rounded-xl">
            <Building2 size={20} />
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Información del fraccionamiento</p>
            <h2 className="text-base font-semibold text-gray-700 leading-tight">
              {form.nombre || "Fraccionamiento"}
            </h2>
            <span className={`inline-block text-[11px] font-medium px-2 py-0.5 rounded-md mt-1
              ${form.estado && form.municipio && form.colonia
                ? "bg-green-50 text-green-600"
                : "bg-amber-50 text-amber-600"
              }`}>
              {form.estado && form.municipio && form.colonia ? "Datos completos" : "Datos incompletos"}
            </span>
          </div>
        </div>
      )}

      <div className="flex justify-end mb-4">
        <button
          onClick={() => setEditando(!editando)}
          className="flex items-center gap-2 border border-[#1632A6] text-[#1632A6] px-4 py-2 rounded-full text-sm font-semibold hover:bg-[#1632A6] hover:text-white transition"
        >
          <Pencil size={14} />
          {editando ? "Cancelar" : "Editar"}
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-6">

        <div className="mb-6">
          {sectionTitle("Identificación")}
          <div>
            <label className={labelClass}>Nombre del fraccionamiento</label>
            <input type="text" name="nombre" value={form.nombre} onChange={handleChange}
              disabled={!editando} placeholder="Ej. Fraccionamiento Las Palmas"
              className={inputClass(!editando)} />
          </div>
        </div>

        <div className="mb-6">
          {sectionTitle("Dirección")}
          <div className="grid grid-cols-1 gap-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2">
                <label className={labelClass}>Calle</label>
                <input type="text" name="calle" value={form.calle} onChange={handleChange}
                  disabled={!editando} placeholder="Ej. Av. Insurgentes"
                  className={inputClass(!editando)} />
              </div>
              <div>
                <label className={labelClass}>Número exterior</label>
                <input type="text" name="num_exterior" value={form.num_exterior} onChange={handleChange}
                  disabled={!editando} placeholder="230"
                  className={inputClass(!editando)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Colonia</label>
                <input type="text" name="colonia" value={form.colonia} onChange={handleChange}
                  disabled={!editando} placeholder="Colonia"
                  className={inputClass(!editando)} />
              </div>
              <div>
                <label className={labelClass}>Código postal</label>
                <input type="text" name="codigo_postal" value={form.codigo_postal} onChange={handleChange}
                  disabled={!editando} placeholder="97000"
                  className={inputClass(!editando)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Municipio</label>
                <input type="text" name="municipio" value={form.municipio} onChange={handleChange}
                  disabled={!editando} placeholder="Municipio"
                  className={inputClass(!editando)} />
              </div>
              <div>
                <label className={labelClass}>Estado</label>
                <input type="text" name="estado" value={form.estado} onChange={handleChange}
                  disabled={!editando} placeholder="Estado"
                  className={inputClass(!editando)} />
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6">
          {sectionTitle("Contacto")}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Teléfono</label>
              <input type="tel" name="telefono_contacto" value={form.telefono_contacto} onChange={handleChange}
                disabled={!editando} placeholder="(999) 123-4567"
                className={inputClass(!editando)} />
            </div>
            <div>
              <label className={labelClass}>Correo electrónico</label>
              <input type="email" name="email_contacto" value={form.email_contacto} onChange={handleChange}
                disabled={!editando} placeholder="contacto@fraccionamiento.com"
                className={inputClass(!editando)} />
            </div>
          </div>
        </div>

        <div className="mb-8">
          {sectionTitle("Configuración")}
          <div className="grid grid-cols-2 gap-4 items-center">
            <div>
              <label className={labelClass}>Plan</label>
              <select name="id_plan" value={form.id_plan} onChange={handleChange}
                disabled={!editando} className={inputClass(!editando)}>
                <option value="">Seleccionar plan...</option>
                <option value="1">Plan Básico</option>
                <option value="2">Plan Estándar</option>
                <option value="3">Plan Premium</option>
              </select>
            </div>
            <div className="flex items-center gap-3 mt-5">
              <input type="checkbox" name="activo" id="activo" checked={form.activo}
                onChange={handleChange} disabled={!editando}
                className="w-4 h-4 accent-[#1632A6] cursor-pointer" />
              <label htmlFor="activo" className="text-sm text-gray-500 cursor-pointer select-none">
                Fraccionamiento activo
              </label>
            </div>
          </div>
        </div>

        {mensaje && (
          <p className={`text-sm text-center mb-4 ${mensaje.includes("Error") ? "text-red-500" : "text-green-600"}`}>
            {mensaje}
          </p>
        )}

        {editando && (
          <div className="flex justify-end border-t border-gray-100 pt-5">
            <button onClick={handleSave} disabled={loading}
              className="flex items-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-7 py-2.5 rounded-full text-sm font-semibold transition shadow-md disabled:opacity-70">
              {loading ? "Guardando..." : <><Save size={16} /> Guardar cambios</>}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Fraccionamiento;