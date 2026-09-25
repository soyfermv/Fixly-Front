import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { User, Mail, Lock, Building, Eye, EyeOff } from "lucide-react";
import Logo from "../../assets/logo/logo.png";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { registroService } from "../../services/authServiceTemp"


const Registro = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [aceptaTerminos, setAceptaTerminos] = useState(false);
  const [aceptaPrivacidad, setAceptaPrivacidad] = useState(false);

  const [form, setForm] = useState({
    nombre: "",
    apellido_paterno: "",
    apellido_materno: "",
    email: "",
    password: "",
    fraccionamiento: "",
    num_telefono: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    if (!aceptaTerminos || !aceptaPrivacidad) {
      setError("Debes aceptar los Términos y Condiciones y el Aviso de Privacidad para registrarte.");
      return;
    }
    setLoading(true);
    try {
      const res = await registroService({ 
        nombre: form.nombre,
        apellido_paterno: form.apellido_paterno,
        apellido_materno: form.apellido_materno,
        email: form.email,
        password: form.password,
        nombre_fraccionamiento: form.fraccionamiento,
        telefono: form.num_telefono,
        acepta_terminos: aceptaTerminos,
        acepta_privacidad: aceptaPrivacidad,
        terminos_version: "0.1",
        privacidad_version: "0.1-borrador",
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("email", form.email);
      navigate("/verificar-correo");

    } catch (err) {
      setError(err.response?.data?.message || "Error al registrarse");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#1f2c3a] to-[#0f1a25]">
      <div className="flex flex-1 items-center justify-center px-4">
        <div className="bg-gray-100 w-full max-w-md md:max-w-lg rounded-3xl shadow-2xl p-10 relative">

          <div className="flex justify-center mb-6">
            <img src={Logo} alt="logo" className="w-32 h-32 object-contain" />
          </div>

          <h2 className="text-center text-2xl font-semibold text-gray-800 mb-6">
            Crear cuenta
          </h2>

          {error && (
            <p role="alert" className="text-red-500 text-center text-sm mb-4">{error}</p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Nombre */}
            <div className="flex items-center bg-gray-300 rounded-full px-6 py-3">
              <User className="text-gray-600 mr-3" size={20} />
              <input type="text" name="nombre" placeholder="Nombre"
                className="bg-transparent w-full outline-none text-base"
                onChange={handleChange} />
            </div>

            {/* Apellido Paterno */}
            <div className="flex items-center bg-gray-300 rounded-full px-6 py-3">
              <User className="text-gray-600 mr-3" size={20} />
              <input type="text" name="apellido_paterno" placeholder="Apellido paterno"
                className="bg-transparent w-full outline-none text-base"
                onChange={handleChange} />
            </div>

            {/* Apellido Materno */}
            <div className="flex items-center bg-gray-300 rounded-full px-6 py-3">
              <User className="text-gray-600 mr-3" size={20} />
              <input type="text" name="apellido_materno" placeholder="Apellido materno"
                className="bg-transparent w-full outline-none text-base"
                onChange={handleChange} />
            </div>

            {/* Correo */}
            <div className="flex items-center bg-gray-300 rounded-full px-6 py-3">
              <Mail className="text-gray-600 mr-3" size={20} />
              <input type="email" name="email" placeholder="Correo electrónico"
                className="bg-transparent w-full outline-none text-base"
                onChange={handleChange} />
            </div>

            {/* Fraccionamiento */}
            <div className="flex items-center bg-gray-300 rounded-full px-6 py-3">
              <Building className="text-gray-600 mr-3" size={20} />
              <input type="text" name="fraccionamiento" placeholder="Nombre del fraccionamiento"
                className="bg-transparent w-full outline-none text-base"
                onChange={handleChange} />
            </div>

            {/* Teléfono */}
            <div>
              <div className="flex items-center bg-gray-300 rounded-full px-4 py-2">
                <PhoneInput
                  country="mx"
                  value={form.num_telefono}
                  onChange={(phone) => setForm({ ...form, num_telefono: phone })}
                  placeholder=""
                  disableCountryCode={false}
                  inputProps={{ placeholder: "" }}
                  inputStyle={{
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    width: "100%",
                    fontSize: "16px",
                  }}
                  buttonStyle={{
                    background: "transparent",
                    border: "none",
                  }}
                  containerStyle={{ width: "100%" }}
                />
              </div>

              {form.num_telefono && (() => {
                const soloNumeros = form.num_telefono.replace(/\D/g, "").slice(2);
                const faltan = 10 - soloNumeros.length;
                return faltan > 0 ? (
                  <p className="text-xs text-gray-500 mt-1 ml-4">
                    Faltan {faltan} dígito{faltan !== 1 ? "s" : ""}
                  </p>
                ) : (
                  <p className="text-xs text-green-500 mt-1 ml-4">Número completo</p>
                );
              })()}
            </div>

            {/* Contraseña */}
            <div className="flex items-center bg-gray-300 rounded-full px-6 py-3">
              <Lock className="text-gray-600 mr-3" size={20} />
              <input type={showPassword ? "text" : "password"} name="password"
                placeholder="Contraseña"
                className="bg-transparent w-full outline-none text-base"
                onChange={handleChange} />
              <button type="button" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={20} className="text-gray-600" /> : <Eye size={20} className="text-gray-600" />}
              </button>
            </div>

            <fieldset className="space-y-3 text-sm text-gray-700" disabled={loading}>
              <legend className="font-semibold mb-2">Aceptación de documentos</legend>
              <div className="flex items-start gap-3">
                <input id="acepta-terminos" name="acepta_terminos" type="checkbox" required
                  checked={aceptaTerminos} onChange={(e) => setAceptaTerminos(e.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 accent-blue-700" />
                <div>
                  <label htmlFor="acepta-terminos">He leído y acepto los Términos y Condiciones.</label>{" "}
                  <a href="/terminos-y-condiciones" target="_blank" rel="noopener noreferrer"
                    className="text-blue-700 underline">Leer términos y condiciones</a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <input id="acepta-privacidad" name="acepta_privacidad" type="checkbox" required
                  checked={aceptaPrivacidad} onChange={(e) => setAceptaPrivacidad(e.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 accent-blue-700" />
                <div>
                  <label htmlFor="acepta-privacidad">He leído y acepto el Aviso de Privacidad.</label>{" "}
                  <a href="/aviso-de-privacidad" target="_blank" rel="noopener noreferrer"
                    className="text-blue-700 underline">Leer aviso de privacidad</a>
                </div>
              </div>
            </fieldset>

            <button
              type="submit"
              disabled={loading || !aceptaTerminos || !aceptaPrivacidad}
              className="w-full bg-blue-700 text-white py-3 rounded-xl text-lg font-semibold hover:bg-blue-800 transition disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  Registrando...
                </>
              ) : (
                "Registrarse"
              )}
            </button>
          </form>

          <p className="text-center text-base text-gray-700 mt-6">
            ¿Ya tienes cuenta?{" "}
            <button onClick={() => navigate("/login")}
              className="font-semibold cursor-pointer hover:underline">
              Iniciar sesión
            </button>
          </p>

        </div>
      </div>
    </div>
  );
};

export default Registro;