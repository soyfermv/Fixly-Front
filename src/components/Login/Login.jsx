import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import Logo from "../../assets/logo/logo.png";
import { loginService } from "../../services/authServiceTemp";
import { usePlan } from "../../context/PlanContext";



const Login = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });
  const { inicializarPlan } = usePlan();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await loginService(form);

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("usuario", JSON.stringify(res.data.usuario));
      localStorage.setItem("fraccionamiento", JSON.stringify(res.data.fraccionamiento));
      localStorage.setItem("lote", JSON.stringify(res.data.lote));
      inicializarPlan(res.data.plan);


      const usuario = res.data.usuario;

      // Residente
      if (usuario.id_rol === 2) {
        navigate("/residente/home");
        return;
      }

      // Admin
      if (!res.data.fraccionamiento?.id_plan) {
        navigate("/seleccionar-plan");
      } else {
        navigate("/home");
      }

    } catch (err) {
      setError(err.response?.data?.message || "Credenciales incorrectas");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#1f2c3a] to-[#0f1a25]">
      <div className="flex flex-1 items-center justify-center px-4">
        <div className="bg-gray-100 w-full max-w-md md:max-w-lg rounded-3xl shadow-2xl p-10 relative">

          <div className="flex justify-center mb-8">
            <img src={Logo} alt="logo" className="w-40 h-40 object-contain" />
          </div>

          {error && (
            <p className="text-red-500 text-center text-sm mb-4">{error}</p>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div className="flex items-center bg-gray-300 rounded-full px-6 py-3">
              <Mail className="text-gray-600 mr-3" size={20} />
              <input
                type="email"
                name="email"
                value={form.email}
                placeholder="Correo electrónico"
                className="bg-transparent w-full outline-none text-base"
                onChange={handleChange}
              />
            </div>

            {/* Password */}
            <div className="flex items-center bg-gray-300 rounded-full px-6 py-3">
              <Lock className="text-gray-600 mr-3" size={20} />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                placeholder="Contraseña"
                className="bg-transparent w-full outline-none text-base"
                onChange={handleChange}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? (
                  <EyeOff size={20} className="text-gray-600" />
                ) : (
                  <Eye size={20} className="text-gray-600" />
                )}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-700 text-white py-3 rounded-xl text-lg font-semibold hover:bg-blue-800 transition disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Iniciando sesión...
                </>
              ) : (
                "Iniciar sesión"
              )}
            </button>
          </form>

          <p className="text-center text-base text-gray-700 mt-6">
            No tienes cuenta?{" "}
            <button onClick={() => navigate("/registro")} className="font-semibold cursor-pointer hover:underline">
              Regístrate
            </button>
          </p>

        </div>
      </div>
    </div>
  );
};

export default Login;