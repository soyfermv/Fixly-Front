import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { CreditCard, Lock, ChevronLeft } from "lucide-react";
import Logo from "../../assets/logo/logo.png";

const PagoSuscripcion = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const plan = location.state?.plan || { nombre: "Plan Estándar", precio: "$1,000", periodo: "/mes" };

  const [form, setForm] = useState({
    numero_tarjeta: "",
    fecha_vencimiento: "",
    cvv: "",
    nombre_titular: "",
    pais: "México",
    direccion: "",
    ciudad: "",
    codigo_postal: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    let { name, value } = e.target;
    if (name === "numero_tarjeta") {
      value = value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
    }
    if (name === "fecha_vencimiento") {
      value = value.replace(/\D/g, "").slice(0, 4);
      if (value.length >= 2) value = value.slice(0, 2) + "/" + value.slice(2);
    }
    if (name === "cvv") {
      value = value.replace(/\D/g, "").slice(0, 3);
    }
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    // TODO: integrar Stripe aquí
    setTimeout(() => {
      setLoading(false);
      navigate("/home");
    }, 1500);
  };

  const inputClass =
    "w-full py-3 px-4 rounded-xl outline-none text-sm transition " +
    "bg-white/5 border border-white/10 text-white placeholder-gray-500 " +
    "focus:border-blue-400/50 focus:ring-2 focus:ring-blue-400/10";

  const labelClass = "text-xs font-semibold text-gray-400 mb-1 block";
  const cardClass = "bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm";

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1f2c3a] to-[#0f1a25] flex flex-col">

      {/* Header */}
      {/* Header */}
      <div className="px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition bg-white/5 hover:bg-white/10 px-3 py-2 rounded-xl"
          >
            <ChevronLeft size={16} />
            Volver
          </button>
          <span className="text-white/20 text-lg">·</span>
          <h1 className="text-sm font-semibold text-white">Configura tu plan</h1>
        </div>
      </div>

      <div className="flex-1 flex items-start justify-center px-4 py-10">
        <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8">

          {/* Formulario izquierda */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">

            {/* Forma de pago */}
            <div className={cardClass}>
              <div className="flex items-center gap-2 mb-5">
                <CreditCard size={16} className="text-blue-400" />
                <h2 className="text-sm font-semibold text-white">Forma de pago</h2>
              </div>

              <div className="flex flex-col gap-4">
                <div>
                  <label className={labelClass}>Número de tarjeta</label>
                  <div className="relative">
                    <input
                      type="text"
                      name="numero_tarjeta"
                      value={form.numero_tarjeta}
                      onChange={handleChange}
                      placeholder="1234 5678 9012 3456"
                      className={inputClass}
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1">
                      <div className="w-6 h-4 bg-blue-600 rounded-sm opacity-60"></div>
                      <div className="w-6 h-4 bg-red-500 rounded-sm opacity-60"></div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Fecha de vencimiento</label>
                    <input
                      type="text"
                      name="fecha_vencimiento"
                      value={form.fecha_vencimiento}
                      onChange={handleChange}
                      placeholder="MM/AA"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>CVV</label>
                    <input
                      type="text"
                      name="cvv"
                      value={form.cvv}
                      onChange={handleChange}
                      placeholder="123"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Nombre del titular</label>
                  <input
                    type="text"
                    name="nombre_titular"
                    value={form.nombre_titular}
                    onChange={handleChange}
                    placeholder="Como aparece en la tarjeta"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* Dirección de facturación */}
            <div className={cardClass}>
              <h2 className="text-sm font-semibold text-white mb-5">Dirección de facturación</h2>

              <div className="flex flex-col gap-4">
                <div>
                  <label className={labelClass}>País o región</label>
                  <select
                    name="pais"
                    value={form.pais}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option style={{ background: "#1f2c3a" }}>México</option>
                    <option style={{ background: "#1f2c3a" }}>Estados Unidos</option>
                    <option style={{ background: "#1f2c3a" }}>Colombia</option>
                    <option style={{ background: "#1f2c3a" }}>Argentina</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Dirección</label>
                  <input
                    type="text"
                    name="direccion"
                    value={form.direccion}
                    onChange={handleChange}
                    placeholder="Calle y número"
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Ciudad</label>
                    <input
                      type="text"
                      name="ciudad"
                      value={form.ciudad}
                      onChange={handleChange}
                      placeholder="Ciudad"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Código postal</label>
                    <input
                      type="text"
                      name="codigo_postal"
                      value={form.codigo_postal}
                      onChange={handleChange}
                      placeholder="97000"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            </div>

          </form>

          {/* Resumen del plan derecha */}
          <div>
            <div className={`${cardClass} sticky top-6`}>

              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-[#1632A6] flex items-center justify-center">
                  <CreditCard size={18} className="text-white" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">{plan.nombre}</h2>
                  <p className="text-xs text-gray-400">Suscripción mensual</p>
                </div>
              </div>

              <div className="flex flex-col gap-3 mb-6">
                {[
                  "Acceso completo a todos los módulos",
                  "Soporte prioritario",
                  "Reportes y estadísticas",
                  "Actualizaciones incluidas",
                ].map((feat, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-gray-300">
                    <div className="w-4 h-4 rounded-full bg-blue-900/50 flex items-center justify-center flex-shrink-0">
                      <svg width="10" height="10" viewBox="0 0 10 10">
                        <path d="M2 5l2.5 2.5L8 3" stroke="#60a5fa" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                      </svg>
                    </div>
                    {feat}
                  </div>
                ))}
              </div>

              <div className="border-t border-white/10 pt-4 flex flex-col gap-2 mb-6">
                <div className="flex justify-between text-sm text-gray-400">
                  <span>Suscripción mensual</span>
                  <span className="text-white">{plan.precio}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-400">
                  <span>IVA (16%)</span>
                  <span className="text-white">$0.00</span>
                </div>
                <div className="flex justify-between text-base font-semibold text-white mt-2 pt-2 border-t border-white/10">
                  <span>Monto a pagar hoy</span>
                  <span>{plan.precio}</span>
                </div>
              </div>

              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full bg-[#1632A6] hover:bg-[#1e40af] text-white py-3 rounded-xl font-semibold text-sm transition flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    Procesando...
                  </>
                ) : (
                  <>
                    <Lock size={14} />
                    Suscribirse
                  </>
                )}
              </button>

              <p className="text-xs text-gray-500 text-center mt-3 flex items-center justify-center gap-1">
                <Lock size={10} />
                Pago seguro con encriptación SSL
              </p>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default PagoSuscripcion;