import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import Logo from "../../assets/logo/logo.png";
import axios from "axios";

const Login = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await axios.post("http://localhost:8000/api/login", form);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("usuario", JSON.stringify(res.data.usuario));
      navigate("/home");
    } catch (err) {
      setError(err.response?.data?.message || "Credenciales incorrectas");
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
              className="w-full bg-blue-700 text-white py-3 rounded-xl text-lg font-semibold hover:bg-blue-800 transition"
            >
              Iniciar sesión
            </button>
          </form>

          <p className="text-center text-base text-gray-700 mt-6">
            No tienes cuenta?{" "}
            <span onClick={() => navigate("/registro")} className="font-semibold cursor-pointer hover:underline">
              Regístrate
            </span>
          </p>

        </div>
      </div>
    </div>
  );
};

export default Login;