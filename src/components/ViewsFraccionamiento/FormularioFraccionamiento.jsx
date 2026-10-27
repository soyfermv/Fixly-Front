import AsyncButton from "../AsyncButton";
import React, { useState, useEffect, useRef } from "react";
import { Save, Building2, Pencil, ImagePlus, Loader2, Trash2, X } from "lucide-react";
import { getFraccionamiento, updateFraccionamiento, getCodigosPostales, subirImagenFraccionamiento, eliminarImagenFraccionamiento } from "../../services/authServiceTemp";
import StripeConnect from "./StripeConnect";
import FeatureGate from "../FeatureGate";
import { confirmMessage } from '../../Utils/systemMessages';
import imagenDefaultFraccionamiento from "../../assets/imagen-default/imagen-default-fraccionamiento.png";

const Fraccionamiento = ({ onGuardar, isModal = false }) => {

  const [form, setForm] = useState({
    nombre: "", calle: "", num_exterior: "", estado: "", municipio: "",
    colonia: "", codigo_postal: "", telefono_contacto: "", email_contacto: "",
    telefono_emergencia: "",
  });

  const [imagenActual, setImagenActual] = useState(null);
  const [imagenPreview, setImagenPreview] = useState(null);
  const [imagenFile, setImagenFile] = useState(null);
  const [subiendoImagen, setSubiendoImagen] = useState(false);
  const [eliminandoImagen, setEliminandoImagen] = useState(false);
  const inputImagenRef = useRef(null);

  const consultaCPRef = useRef(0);
  const [editando, setEditando] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [colonias, setColonias] = useState([]);
  const [estados, setEstados] = useState([]);
  const [municipios, setMunicipios] = useState([]);
  const [errorCP, setErrorCP] = useState('');
  const [loadingCP, setLoadingCP] = useState(false);

  useEffect(() => {
    getFraccionamiento()
      .then(res => {
        setForm({
          nombre: res.data.nombre || "",
          calle: res.data.calle || "",
          num_exterior: res.data.num_exterior || "",
          estado: res.data.estado || "",
          municipio: res.data.municipio || "",
          colonia: res.data.colonia || "",
          codigo_postal: res.data.codigo_postal || "",
          telefono_contacto: res.data.telefono_contacto || "",
          email_contacto: res.data.email_contacto || "",
          telefono_emergencia: res.data.telefono_emergencia || "",
        });
        setImagenActual(res.data.imagen || null);
      })
      .catch(err => console.error(err));

  }, []);

  useEffect(() => {
    const cp = String(form.codigo_postal);
    const consulta = ++consultaCPRef.current;
    let activo = true;
    const timer = setTimeout(async () => {
      if (!/^\d{5}$/.test(cp)) return;
      setLoadingCP(true);
      setErrorCP('');
      try {
        const { data } = await getCodigosPostales(cp);
        if (!activo || consulta !== consultaCPRef.current) return;
        const opciones = Array.isArray(data.colonias) ? data.colonias : [];
        if (!data.estado || !data.municipio || !opciones.length) {
          setErrorCP('No se encontraron datos para este código postal. Revisa el código o intenta nuevamente.');
          return;
        }
        setEstados([data.estado]);
        setMunicipios([data.municipio]);
        setColonias(opciones);
        setForm(prev => ({
          ...prev,
          estado: data.estado,
          municipio: data.municipio,
          colonia: opciones.includes(prev.colonia) ? prev.colonia : (opciones.length === 1 ? opciones[0] : ''),
        }));
      } catch {
        if (activo && consulta === consultaCPRef.current) setErrorCP('No se pudo consultar el código postal. Intenta nuevamente.');
      } finally {
        if (activo && consulta === consultaCPRef.current) setLoadingCP(false);
      }
    }, 500);
    return () => { activo = false; clearTimeout(timer); };
  }, [form.codigo_postal]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === 'telefono_contacto' || name === 'telefono_emergencia') {
      const digitos = value.replace(/\D/g, '');
      const nacional = digitos.length === 12 && digitos.startsWith('52') ? digitos.slice(2) : digitos;
      setForm(prev => ({ ...prev, [name]: nacional.slice(0, 10) }));
      return;
    }
    if (name === 'codigo_postal') {
      const cp = value.replace(/\D/g, '').slice(0, 5);
      if (cp === form.codigo_postal) return;
      consultaCPRef.current += 1;
      setEstados([]);
      setMunicipios([]);
      setColonias([]);
      setErrorCP('');
      setLoadingCP(cp.length === 5);
      setForm(prev => ({ ...prev, codigo_postal: cp, estado: '', municipio: '', colonia: '' }));
      return;
    }
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleImagenChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const maxMB = 5;
    if (file.size > maxMB * 1024 * 1024) {
      setMensaje(`La imagen no puede pesar más de ${maxMB}MB`);
      return;
    }

    const formatosValidos = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!formatosValidos.includes(file.type)) {
      setMensaje("Solo se permiten imágenes JPG, PNG o WEBP");
      return;
    }

    setMensaje("");
    setImagenFile(file);
    setImagenPreview(URL.createObjectURL(file));
    e.target.value = "";
  };

  const handleSubirImagen = async () => {
    if (!imagenFile) return;
    setSubiendoImagen(true);
    setMensaje("");
    try {
      const formData = new FormData();
      formData.append("imagen", imagenFile);
      const res = await subirImagenFraccionamiento(formData);
      setImagenActual(res.data.imagen);
      setImagenPreview(null);
      setImagenFile(null);
      setMensaje("Imagen actualizada correctamente");
    } catch {
      setMensaje("Error al subir la imagen");
    } finally {
      setSubiendoImagen(false);
    }
  };

  const handleEliminarImagen = async () => {
    if (!await confirmMessage("¿Estás seguro de eliminar la imagen del fraccionamiento?", { title: 'Eliminar imagen' })) return;
    setEliminandoImagen(true);
    setMensaje("");
    try {
      await eliminarImagenFraccionamiento();
      setImagenActual(null);
      setImagenPreview(null);
      setImagenFile(null);
      setMensaje("Imagen eliminada correctamente");
    } catch {
      setMensaje("Error al eliminar la imagen");
    } finally {
      setEliminandoImagen(false);
    }
  };

  const handleCancelarImagen = () => {
    setImagenFile(null);
    setImagenPreview(null);
    setMensaje("");
  };

  const handleSave = async () => {
    if (form.telefono_contacto && !/^[0-9]{10}$/.test(form.telefono_contacto)) {
      setMensaje('Error: el teléfono de contacto debe tener 10 dígitos, sin +52.');
      return;
    }
    if (form.telefono_emergencia && form.telefono_emergencia !== '911' && !/^[0-9]{10}$/.test(form.telefono_emergencia)) {
      setMensaje('Error: el teléfono de emergencia debe tener 10 dígitos, o ser 911.');
      return;
    }
    setLoading(true);
    setMensaje("");
    try {
      await updateFraccionamiento(form);
      setMensaje("Cambios guardados correctamente");
      setEditando(false);
      if (onGuardar) onGuardar();
    } catch {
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
      {!isModal && <StripeConnect />}

      {!isModal && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-5 mb-4 flex items-center gap-4">
          <div className="bg-[#1632A6] text-white p-3 rounded-xl">
            <Building2 size={20} />
          </div>
          <div>
            <p className="text-xs text-gray-600 mb-0.5">
              En este apartado deberás completar los datos de tu fraccionamiento
            </p>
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

        {/* ── IMAGEN DEL FRACCIONAMIENTO ── */}
        <div className="mb-6">
          {sectionTitle("Imagen del fraccionamiento")}
          <p className="text-xs text-gray-400 mb-4">
            Esta imagen se mostrará a los residentes en su pantalla de inicio. Máximo 5MB · JPG, PNG o WEBP.
          </p>

          <FeatureGate
            feature="imagen_personalizada"
            fallback={
              <div className="flex items-center gap-5">
                <div className="relative w-48 h-24 flex-shrink-0 rounded-xl overflow-hidden bg-gray-50 border-2 border-dashed border-gray-100 opacity-90">
                  <img
                    src={imagenDefaultFraccionamiento}
                    alt="Imagen por default"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <p className="text-sm font-semibold text-gray-700">Imagen por default</p>
                  <p className="text-xs text-gray-400 max-w-xs">
                    Actualiza a <span className="font-semibold text-[#1632A6]">Plan Pro</span> para personalizar la imagen que ven tus residentes.
                  </p>
                </div>
              </div>
            }
          >
            <div className="flex items-center gap-5">

              {/* Thumbnail rectangular */}
              <div
                onClick={() => editando && inputImagenRef.current.click()}
                className={`relative w-48 h-24 flex-shrink-0 rounded-xl overflow-hidden bg-gray-50 border-2 border-dashed transition-all duration-200
                  ${editando
                    ? "border-gray-200 cursor-pointer group hover:border-[#1632A6]"
                    : "border-gray-100 cursor-not-allowed opacity-80"
                  }`}
              >
                {imagenPreview || imagenActual ? (
                  <>
                    <img
                      src={imagenPreview || imagenActual}
                      alt="Imagen del fraccionamiento"
                      className="w-full h-full object-cover"
                    />
                    {editando && (
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <div className="bg-white/90 text-gray-700 px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow">
                          <ImagePlus size={11} /> Cambiar
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className={`flex flex-col items-center justify-center h-full gap-1.5 transition-colors
                    ${editando ? "text-gray-300 group-hover:text-[#1632A6]" : "text-gray-200"}`}>
                    <ImagePlus size={22} strokeWidth={1.5} />
                    <p className="text-[10px] font-medium">Subir imagen</p>
                  </div>
                )}
              </div>

              {/* Info y botones */}
              <div className="flex flex-col gap-1.5">
                <p className="text-sm font-semibold text-gray-700">
                  {imagenFile
                    ? imagenFile.name
                    : imagenActual
                      ? "Imagen cargada"
                      : "Sin imagen"
                  }
                </p>
                {imagenFile && (
                  <p className="text-xs text-gray-400">
                    {(imagenFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                )}
                <p className="text-xs text-gray-400">JPG, PNG o WEBP · máx. 5MB</p>

                {editando && (
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <button
                      onClick={() => inputImagenRef.current.click()}
                      className="flex items-center gap-1.5 border border-gray-300 text-gray-600 px-3 py-1.5 rounded-full text-xs font-semibold hover:bg-gray-50 transition"
                    >
                      <ImagePlus size={12} />
                      {imagenActual || imagenPreview ? "Cambiar" : "Seleccionar"}
                    </button>

                    {imagenFile && (
                      <>
                        <AsyncButton loadingLabel="Procesando..."
                          onClick={handleSubirImagen}
                          disabled={subiendoImagen}
                          className="flex items-center gap-1.5 bg-[#1632A6] hover:bg-[#1e40af] text-white px-3 py-1.5 rounded-full text-xs font-semibold transition shadow-sm disabled:opacity-70"
                        >
                          {subiendoImagen
                            ? <><Loader2 size={12} className="animate-spin" /> Subiendo...</>
                            : <><Save size={12} /> Guardar</>
                          }
                        </AsyncButton>
                        <button
                          onClick={handleCancelarImagen}
                          className="flex items-center gap-1 text-gray-400 hover:text-gray-600 text-xs font-medium transition"
                        >
                          <X size={12} /> Cancelar
                        </button>
                      </>
                    )}

                    {imagenActual && !imagenFile && (
                      <button
                        onClick={handleEliminarImagen}
                        disabled={eliminandoImagen}
                        className="flex items-center gap-1.5 border border-rose-200 text-rose-500 hover:bg-rose-50 px-3 py-1.5 rounded-full text-xs font-semibold transition disabled:opacity-70"
                      >
                        {eliminandoImagen
                          ? <><Loader2 size={12} className="animate-spin" /> Eliminando...</>
                          : <><Trash2 size={12} /> Eliminar</>
                        }
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </FeatureGate>

          <input
            type="file"
            accept="image/jpg,image/jpeg,image/png,image/webp"
            ref={inputImagenRef}
            onChange={handleImagenChange}
            className="hidden"
          />
        </div>

        {/* ── IDENTIFICACIÓN ── */}
        <div className="mb-6">
          {sectionTitle("Identificación")}
          <div>
            <label className={labelClass}>Nombre del fraccionamiento</label>
            <input type="text" name="nombre" value={form.nombre} onChange={handleChange}
              disabled={!editando} placeholder="Ej. Fraccionamiento Las Palmas"
              className={inputClass(!editando)} />
          </div>
        </div>

        {/* ── DIRECCIÓN ── */}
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="fracc-cp" className={labelClass}>Código postal</label>
                <input id="fracc-cp" type="text" inputMode="numeric" name="codigo_postal"
                  value={form.codigo_postal} onChange={handleChange} disabled={!editando}
                  placeholder="97000" maxLength={5} className={inputClass(!editando)} />
                {loadingCP && <p role="status" className="text-xs text-gray-500 mt-1">Consultando código postal...</p>}
                {errorCP && <p role="alert" className="text-xs text-red-500 mt-1">{errorCP}</p>}
              </div>
              {[
                ['estado', 'Estado', estados],
                ['municipio', 'Municipio', municipios],
                ['colonia', 'Colonia', colonias],
              ].map(([campo, etiqueta, opciones]) => {
                const disponibles = [...new Set([...opciones, form[campo]].filter(Boolean))];
                const deshabilitado = !editando || loadingCP || !disponibles.length;
                return (
                  <div key={campo}>
                    <label htmlFor={`fracc-${campo}`} className={labelClass}>{etiqueta}</label>
                    {campo === 'colonia' && colonias.length === 0 ? (
                      <input id="fracc-colonia" type="text" name="colonia" value={form.colonia}
                        onChange={handleChange} disabled={!editando} placeholder="Colonia"
                        className={inputClass(!editando)} />
                    ) : (
                    <select id={`fracc-${campo}`} name={campo} value={form[campo]} onChange={handleChange}
                      disabled={deshabilitado} className={inputClass(deshabilitado)}>
                      <option value="">{disponibles.length ? 'Selecciona una opción' : 'Ingresa un código postal válido'}</option>
                      {disponibles.map(opcion => <option key={opcion} value={opcion}>{opcion}</option>)}
                    </select>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── CONTACTO ── */}
        <div className="mb-6">
          {sectionTitle("Contacto")}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Teléfono de contacto</label>
              <input type="tel" name="telefono_contacto" value={form.telefono_contacto} onChange={handleChange}
                inputMode="numeric" autoComplete="tel-national"
                aria-describedby="fracc-contacto-ayuda"
                disabled={!editando} placeholder="9991234567"
                className={inputClass(!editando)} />
              <p id="fracc-contacto-ayuda" className="text-xs text-gray-500 mt-1 ml-1">10 dígitos, sin +52 · {String(form.telefono_contacto).length}/10</p>
            </div>
            <div>
              <label className={labelClass}>Correo electrónico</label>
              <input type="email" name="email_contacto" value={form.email_contacto} onChange={handleChange}
                disabled={!editando} placeholder="contacto@fraccionamiento.com"
                className={inputClass(!editando)} />
            </div>
          </div>
        </div>

        {/* ── EMERGENCIAS ── */}
        <div className="mb-6">
          {sectionTitle("Emergencias")}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Teléfono de emergencia</label>
              <input type="tel" name="telefono_emergencia" value={form.telefono_emergencia} onChange={handleChange}
                inputMode="numeric" aria-describedby="fracc-emergencia-ayuda"
                disabled={!editando} placeholder="9991234567 o 911"
                className={inputClass(!editando)} />
              <p id="fracc-emergencia-ayuda" className="text-xs text-gray-500 mt-1 ml-1">
                10 dígitos, sin +52, o 911. Se usará en el botón de pánico de los residentes.
              </p>
            </div>
          </div>
        </div>

        {/* ── CONFIGURACIÓN ── */}

        {mensaje && (
          <p className={`text-sm text-center mb-4 font-medium ${mensaje.includes("Error") ? "text-red-500" : "text-green-600"}`}>
            {mensaje}
          </p>
        )}

        {editando && (
          <div className="flex justify-end border-t border-gray-100 pt-5">
            <button onClick={handleSave} disabled={loading || loadingCP || !form.estado || !form.municipio || !form.colonia}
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
