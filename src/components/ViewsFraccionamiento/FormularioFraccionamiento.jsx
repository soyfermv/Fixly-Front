import React, { useState } from "react";
import { Save, Building2 } from "lucide-react";

const Fraccionamiento = ({ onGuardar, isModal = false }) => {

  const [form, setForm] = useState({
    nombre: "",
    direccion: "",
    ciudad: "",
    estado: "",
    municipio: "",
    colonia: "",
    codigo_postal: "",
    telefono_contacto: "",
    email_contacto: "",
    id_plan: "",
    activo: true,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handleSave = () => {
    console.log("Guardar fraccionamiento:", form);
    if (onGuardar) onGuardar();
  };

  const inputClass =
    "w-full bg-gray-50 border border-gray-200 py-2.5 px-4 rounded-xl outline-none text-gray-700 text-sm focus:border-[#1632A6] focus:ring-2 focus:ring-[#1632A6]/10 transition mt-1";

  const labelClass = "text-xs font-semibold text-gray-400 uppercase tracking-wide";

  const sectionTitle = (title) => (
    <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4 pb-2 border-b border-gray-100">
      {title}
    </p>
  );

  return (
    <div className="w-full p-6">

      {/* Header card — solo visible fuera del modal */}
      {!isModal && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-5 mb-4 flex items-center gap-4">
          <div className="bg-[#1632A6] text-white p-3 rounded-xl">
            <Building2 size={20} />
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Completar información del fraccionamiento</p>
            <h2 className="text-base font-semibold text-gray-700 leading-tight">
              {form.nombre || "fraccionamiento"}
            </h2>
            <span className="inline-block bg-amber-50 text-amber-600 text-[11px] font-medium px-2 py-0.5 rounded-md mt-1">
              Datos incompletos
            </span>
          </div>
        </div>
      )}

      {/* Form card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-6">

        <div className="mb-6">
          {sectionTitle("Identificación")}
          <div>
            <label className={labelClass}>Nombre del fraccionamiento</label>
            <input type="text" name="nombre" value={form.nombre} onChange={handleChange}
              placeholder="Ej. Fraccionamiento Las Palmas" className={inputClass} />
          </div>
        </div>

        <div className="mb-6">
          {sectionTitle("Dirección")}
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className={labelClass}>Calle y número</label>
              <input type="text" name="direccion" value={form.direccion} onChange={handleChange}
                placeholder="Ej. Av. Insurgentes 230" className={inputClass} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Colonia</label>
                <input type="text" name="colonia" value={form.colonia} onChange={handleChange}
                  placeholder="Colonia" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Código postal</label>
                <input type="text" name="codigo_postal" value={form.codigo_postal} onChange={handleChange}
                  placeholder="97000" className={inputClass} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>Municipio</label>
                <input type="text" name="municipio" value={form.municipio} onChange={handleChange}
                  placeholder="Municipio" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Ciudad</label>
                <input type="text" name="ciudad" value={form.ciudad} onChange={handleChange}
                  placeholder="Ciudad" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Estado</label>
                <input type="text" name="estado" value={form.estado} onChange={handleChange}
                  placeholder="Estado" className={inputClass} />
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
                placeholder="(999) 123-4567" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Correo electrónico</label>
              <input type="email" name="email_contacto" value={form.email_contacto} onChange={handleChange}
                placeholder="contacto@fraccionamiento.com" className={inputClass} />
            </div>
          </div>
        </div>

        <div className="mb-8">
          {sectionTitle("Configuración")}
          <div className="grid grid-cols-2 gap-4 items-center">
            <div>
              <label className={labelClass}>Plan</label>
              <select name="id_plan" value={form.id_plan} onChange={handleChange} className={inputClass}>
                <option value="">Seleccionar plan...</option>
                <option value="1">Plan Básico</option>
                <option value="2">Plan Estándar</option>
                <option value="3">Plan Premium</option>
              </select>
            </div>
            <div className="flex items-center gap-3 mt-5">
              <input type="checkbox" name="activo" id="activo" checked={form.activo}
                onChange={handleChange} className="w-4 h-4 accent-[#1632A6] cursor-pointer" />
              <label htmlFor="activo" className="text-sm text-gray-500 cursor-pointer select-none">
                Fraccionamiento activo
              </label>
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t border-gray-100 pt-5">
          <button onClick={handleSave}
            className="flex items-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-7 py-2.5 rounded-full text-sm font-semibold transition shadow-md">
            Guardar cambios <Save size={16} />
          </button>
        </div>

      </div>
    </div>
  );
};

export default Fraccionamiento;