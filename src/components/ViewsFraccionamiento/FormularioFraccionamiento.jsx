import React, { useState, useEffect, useRef } from "react";
import { Save, Building2, Pencil, X } from "lucide-react";
import { getFraccionamiento, updateFraccionamiento, getPlanes } from "../../services/authServiceTemp";
import { getCodigosPostales } from "../../services/authServiceTemp";

/* ── Estilos ─────────────────────────────────────────────────────── */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&display=swap');

  .fc-wrap { font-family: 'DM Sans', sans-serif; background: #F5F6FA; min-height: 100vh; padding: 24px; }

  /* banner */
  .fc-banner {
    background: #fff; border-radius: 16px; border: 1px solid #E8EAF0;
    padding: 16px 20px; margin-bottom: 16px;
    display: flex; align-items: center; gap: 14px;
  }
  .fc-banner-icon {
    background: #1632A6; color: #fff;
    width: 44px; height: 44px; border-radius: 12px;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .fc-banner-title { font-size: 15px; font-weight: 600; color: #111827; margin: 0 0 2px; }
  .fc-banner-sub   { font-size: 12px; color: #6B7280; margin: 0 0 4px; }
  .fc-badge-ok  { display: inline-block; font-size: 11px; font-weight: 600; padding: 2px 10px; border-radius: 20px; background: #ECFDF5; color: #065F46; }
  .fc-badge-warn{ display: inline-block; font-size: 11px; font-weight: 600; padding: 2px 10px; border-radius: 20px; background: #FEFCE8; color: #854D0E; }

  /* toolbar editar */
  .fc-toolbar { display: flex; justify-content: flex-end; margin-bottom: 12px; gap: 8px; }
  .fc-btn-edit {
    display: flex; align-items: center; gap: 6px;
    border: 1px solid #1632A6; color: #1632A6; background: transparent;
    padding: 8px 18px; border-radius: 10px; font-size: 13px; font-weight: 600;
    cursor: pointer; font-family: inherit; transition: all .15s;
  }
  .fc-btn-edit:hover { background: #1632A6; color: #fff; }
  .fc-btn-cancel {
    display: flex; align-items: center; gap: 6px;
    border: 1px solid #E8EAF0; color: #6B7280; background: transparent;
    padding: 8px 18px; border-radius: 10px; font-size: 13px; font-weight: 600;
    cursor: pointer; font-family: inherit; transition: all .15s;
  }
  .fc-btn-cancel:hover { background: #F5F6FA; }

  /* card principal */
  .fc-card {
    background: #fff; border-radius: 16px; border: 1px solid #E8EAF0; padding: 28px 32px;
    transition: border-color .2s;
  }
  .fc-card.is-editing {
    border-color: #1632A6;
    box-shadow: 0 0 0 3px rgba(22,50,166,0.07);
  }

  /* banner modo edición */
  .fc-edit-notice {
    display: flex; align-items: center; gap: 8px;
    background: #EEF0FF; border-radius: 10px;
    padding: 10px 14px; margin-bottom: 24px;
    font-size: 12px; font-weight: 600; color: #3730A3;
  }
  .fc-edit-notice-dot {
    width: 7px; height: 7px; border-radius: 50%; background: #4F46E5; flex-shrink: 0;
    animation: fc-pulse 1.4s ease-in-out infinite;
  }
  @keyframes fc-pulse {
    0%, 100% { opacity: 1; } 50% { opacity: 0.3; }
  }

  /* sección */
  .fc-section { margin-bottom: 28px; }
  .fc-section-title {
    font-size: 10px; font-weight: 700; text-transform: uppercase;
    letter-spacing: 0.09em; color: #9CA3AF;
    padding-bottom: 8px; border-bottom: 1px solid #F0F1F5;
    margin-bottom: 16px;
  }

  /* label */
  .fc-label {
    display: block; font-size: 11px; font-weight: 600;
    text-transform: uppercase; letter-spacing: 0.06em;
    color: #9CA3AF; margin-bottom: 5px;
  }

  /* ── MODO LECTURA: texto plano, sin borde de input ── */
  .fc-value {
    font-size: 14px; font-weight: 500; color: #111827;
    padding: 8px 0; border-bottom: 1px solid #F0F1F5;
    min-height: 36px;
  }
  .fc-value.empty { color: #C0C4CE; font-style: italic; font-weight: 400; }

  /* ── MODO EDICIÓN: input con borde visible y fondo blanco ── */
  .fc-input {
    width: 100%; font-size: 13px; font-weight: 400; color: #111827;
    background: #F9FAFB; border: 1.5px solid #D1D5DB;
    border-radius: 8px; padding: 9px 12px; outline: none;
    font-family: inherit; box-sizing: border-box;
    transition: border-color .15s, background .15s;
  }
  .fc-input:focus { border-color: #1632A6; background: #fff; box-shadow: 0 0 0 3px rgba(22,50,166,0.08); }
  .fc-input::placeholder { color: #C0C4CE; }
  .fc-input:disabled { background: #F5F6FA; color: #9CA3AF; cursor: not-allowed; border-color: #E8EAF0; }

  /* checkbox modo edición */
  .fc-check-wrap { display: flex; align-items: center; gap: 10px; padding: 8px 0; }
  .fc-check-wrap input[type=checkbox] { width: 16px; height: 16px; accent-color: #1632A6; cursor: pointer; }
  .fc-check-label { font-size: 13px; color: #374151; cursor: pointer; user-select: none; }

  /* spinner CP */
  .fc-cp-wrap { position: relative; }
  .fc-cp-spin {
    position: absolute; right: 10px; top: 50%; transform: translateY(-50%);
    width: 14px; height: 14px; border: 2px solid #1632A6;
    border-top-color: transparent; border-radius: 50%; animation: spin .7s linear infinite;
  }
  @keyframes spin { to { transform: translateY(-50%) rotate(360deg); } }

  /* footer guardar */
  .fc-footer {
    border-top: 1px solid #F0F1F5; padding-top: 20px;
    display: flex; justify-content: flex-end; gap: 8px; align-items: center;
  }
  .fc-btn-save {
    display: flex; align-items: center; gap: 8px;
    background: #1632A6; color: #fff; border: none; border-radius: 10px;
    padding: 10px 24px; font-size: 13px; font-weight: 600;
    cursor: pointer; font-family: inherit; transition: background .15s;
  }
  .fc-btn-save:hover:not(:disabled) { background: #1e3fbf; }
  .fc-btn-save:disabled { opacity: 0.65; cursor: not-allowed; }

  .fc-msg-ok  { font-size: 13px; color: #059669; text-align: center; margin-bottom: 12px; }
  .fc-msg-err { font-size: 13px; color: #EF4444; text-align: center; margin-bottom: 12px; }

  .fc-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .fc-grid-3 { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; }
  .fc-field  { display: flex; flex-direction: column; }
`;

const Fraccionamiento = ({ onGuardar, isModal = false }) => {
  const [form, setForm] = useState({
    nombre: "",
    calle: "",
    num_exterior: "",
    estado: "",
    municipio: "",
    colonia: "",
    codigo_postal: "",
    telefono_contacto: "",
    email_contacto: "",
    id_plan: "",
    activo: true,
  });

  const timeoutRef = useRef(null);
  const [planes, setPlanes]     = useState([]);
  const [editando, setEditando] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [mensaje, setMensaje]   = useState("");
  const [colonias, setColonias] = useState([]);
  const [loadingCP, setLoadingCP] = useState(false);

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

    getPlanes()
      .then(res => setPlanes(res.data))
      .catch(err => console.error(err));
  }, []);

  const fetchDatosIniciales = async () => {
    setLoading(true);
    try {
      const [resFracc, resPlanes] = await Promise.all([
        getFraccionamiento(),
        getPlanes()
      ]);

      setForm({
        nombre: resFracc.data.nombre || "",
        calle: resFracc.data.calle || "",
        num_exterior: resFracc.data.num_exterior || "",
        estado: resFracc.data.estado || "",
        municipio: resFracc.data.municipio || "",
        colonia: resFracc.data.colonia || "",
        codigo_postal: resFracc.data.codigo_postal || "",
        telefono_contacto: resFracc.data.telefono_contacto || "",
        email_contacto: resFracc.data.email_contacto || "",
        id_plan: resFracc.data.id_plan || "",
        activo: resFracc.data.activo ?? true,
      });
      setPlanes(resPlanes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === "checkbox" ? checked : value;
    setForm({ ...form, [name]: newValue });

    if (name === "codigo_postal") {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => buscarCodigoPostal(value), 500);
    }
  };

  const buscarCodigoPostal = async (cp) => {
    if (cp.length !== 5) {
      setColonias([]);
      setForm(prev => ({ ...prev, estado: "", municipio: "", colonia: "" }));
      return;
    }
    setLoadingCP(true);
    try {
      const res  = await getCodigosPostales(cp);
      const data = res.data;
      setColonias(data.colonias ?? []);
      setForm(prev => ({
        ...prev,
        estado: data.estado ?? prev.estado,
        municipio: data.municipio ?? prev.municipio,
        colonia: data.colonias?.[0] ?? prev.colonia,
      }));
    } catch (err) {
      console.error("CP no encontrado:", err);
      setColonias([]);
    } finally {
      setLoadingCP(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setMensaje("");
    try {
      await updateFraccionamiento(form);
      setMensaje("Cambios guardados correctamente");
      setEditando(false);
      if (onGuardar) onGuardar();
    } catch (err) {
      setMensaje("Error al guardar los cambios");
    } finally {
      setIsSaving(false);
    }
  };

  /* ── Helpers de renderizado ──────────────────────────────────── */
  const val = (v) =>
    v ? (
      <div className="fc-value">{v}</div>
    ) : (
      <div className="fc-value empty">Sin datos</div>
    );

  const field = (label, content) => (
    <div className="fc-field">
      <label className="fc-label">{label}</label>
      {content}
    </div>
  );

  const inp = (name, placeholder, type = "text", extraProps = {}) => (
    <input
      type={type}
      name={name}
      value={form[name]}
      onChange={handleChange}
      placeholder={placeholder}
      className="fc-input"
      {...extraProps}
    />
  );

  const datosCompletos = form.estado && form.municipio && form.colonia;
  const planNombre = planes.find(p => String(p.id) === String(form.id_plan))?.nombre;

  return (
    <>
      <style>{STYLES}</style>

      <div className="fc-wrap">

        {/* ── Banner info ──────────────────────────────────── */}
        {!isModal && (
          <div className="fc-banner">
            <div className="fc-banner-icon">
              <Building2 size={20} />
            </div>
            <div>
              <p className="fc-banner-sub">
                En este apartado deberás completar los datos de tu fraccionamiento y gestionar tu plan.
              </p>
              <p className="fc-banner-title">{form.nombre || "Fraccionamiento"}</p>
              <span className={datosCompletos ? "fc-badge-ok" : "fc-badge-warn"}>
                {datosCompletos ? "Datos completos" : "Datos incompletos"}
              </span>
            </div>
          </div>
        )}

        {/* ── Toolbar ──────────────────────────────────────── */}
        <div className="fc-toolbar">
          {editando ? (
            <button className="fc-btn-cancel" onClick={() => setEditando(false)}>
              <X size={14} /> Cancelar
            </button>
          ) : (
            <button className="fc-btn-edit" onClick={() => setEditando(true)}>
              <Pencil size={14} /> Editar
            </button>
          )}
        </div>

        {/* ── Card principal ───────────────────────────────── */}
        <div className={`fc-card${editando ? " is-editing" : ""}`}>

          {/* aviso modo edición */}
          {editando && (
            <div className="fc-edit-notice">
              <div className="fc-edit-notice-dot" />
              Modo edición activo — modifica los campos y guarda los cambios
            </div>
          )}

          {/* ── Identificación ─────────────────────────────── */}
          <div className="fc-section">
            <p className="fc-section-title">Identificación</p>
            {field(
              "Nombre del fraccionamiento",
              editando
                ? inp("nombre", "Ej. Fraccionamiento Las Palmas")
                : val(form.nombre)
            )}
          </div>

          {/* ── Dirección ──────────────────────────────────── */}
          <div className="fc-section">
            <p className="fc-section-title">Dirección</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

              <div className="fc-grid-3">
                {field(
                  "Calle",
                  editando ? inp("calle", "Ej. Av. Insurgentes") : val(form.calle)
                )}
                {field(
                  "Número exterior",
                  editando ? inp("num_exterior", "230") : val(form.num_exterior)
                )}
              </div>

              <div className="fc-grid-2">
                {field(
                  "Colonia",
                  editando ? (
                    colonias.length > 0 ? (
                      <select name="colonia" value={form.colonia} onChange={handleChange} className="fc-input">
                        {colonias.map((c, i) => <option key={i} value={c}>{c}</option>)}
                      </select>
                    ) : inp("colonia", "Colonia")
                  ) : val(form.colonia)
                )}
                {field(
                  "Código postal",
                  editando ? (
                    <div className="fc-cp-wrap">
                      {inp("codigo_postal", "97000", "text", { maxLength: 5 })}
                      {loadingCP && <div className="fc-cp-spin" />}
                    </div>
                  ) : val(form.codigo_postal)
                )}
              </div>

              <div className="fc-grid-2">
                {field(
                  "Municipio",
                  editando ? inp("municipio", "Municipio") : val(form.municipio)
                )}
                {field(
                  "Estado",
                  editando ? inp("estado", "Estado") : val(form.estado)
                )}
              </div>
            </div>
          </div>

          {/* ── Contacto ───────────────────────────────────── */}
          <div className="fc-section">
            <p className="fc-section-title">Contacto</p>
            <div className="fc-grid-2">
              {field(
                "Teléfono",
                editando ? inp("telefono_contacto", "(999) 123-4567", "tel") : val(form.telefono_contacto)
              )}
              {field(
                "Correo electrónico",
                editando ? inp("email_contacto", "contacto@fraccionamiento.com", "email") : val(form.email_contacto)
              )}
            </div>
          </div>

          {/* ── Configuración ──────────────────────────────── */}
          <div className="fc-section">
            <p className="fc-section-title">Configuración</p>
            <div className="fc-grid-2">
              {field(
                "Plan",
                editando ? (
                  <select name="id_plan" value={form.id_plan} onChange={handleChange} className="fc-input">
                    <option value="">Seleccionar plan...</option>
                    {planes.map(plan => (
                      <option key={plan.id} value={plan.id}>{plan.nombre}</option>
                    ))}
                  </select>
                ) : val(planNombre)
              )}
              <div className="fc-field">
                <label className="fc-label">Estado del fraccionamiento</label>
                {editando ? (
                  <div className="fc-check-wrap">
                    <input type="checkbox" name="activo" id="activo"
                      checked={form.activo} onChange={handleChange} />
                    <label htmlFor="activo" className="fc-check-label">
                      Fraccionamiento activo
                    </label>
                  </div>
                ) : (
                  <div className="fc-value">
                    <span style={{
                      display: "inline-block",
                      fontSize: 12, fontWeight: 600,
                      padding: "2px 10px", borderRadius: 20,
                      background: form.activo ? "#ECFDF5" : "#FEF2F2",
                      color: form.activo ? "#065F46" : "#991B1B",
                    }}>
                      {form.activo ? "Activo" : "Inactivo"}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── Mensaje feedback ─────────────────────────────── */}
          {mensaje && (
            <p className={mensaje.includes("Error") ? "fc-msg-err" : "fc-msg-ok"}>
              {mensaje}
            </p>
          )}

          {/* ── Footer guardar ───────────────────────────────── */}
          {editando && (
            <div className="fc-footer">
              <button className="fc-btn-cancel" onClick={() => setEditando(false)}>
                <X size={14} /> Cancelar
              </button>
              <button className="fc-btn-save" onClick={handleSave} disabled={loading}>
                {loading ? "Guardando..." : <><Save size={14} /> Guardar cambios</>}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Fraccionamiento;