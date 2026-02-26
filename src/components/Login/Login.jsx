import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { User, Lock, Eye, EyeOff } from "lucide-react";
import Logo from "../../assets/logo/logo.png";
const Login = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate("/home");
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#1f2c3a] to-[#0f1a25]">
      
      {/* Header */}
      <div className="w-full bg-[#2c3e50] py-6 shadow-md">
        <h1 className="text-center text-2xl font-semibold text-white">
        </h1>
      </div>

      {/* Card */}
      <div className="flex flex-1 items-center justify-center px-4">
        <div className="bg-gray-100 w-full max-w-md md:max-w-lg rounded-3xl shadow-2xl p-10 relative">


          {/* Logo */}
          <div className="flex justify-center mb-8">
            <img src={Logo} alt="logo" className="w-40 h-40 object-contain" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Usuario */}
            <div className="flex items-center bg-gray-300 rounded-full px-6 py-3">
              <User className="text-gray-600 mr-3" size={20} />
              <input
                type="text"
                placeholder="Usuario"
                className="bg-transparent w-full outline-none text-base"
              />
            </div>

            {/* Password */}
            <div className="flex items-center bg-gray-300 rounded-full px-6 py-3">
              <Lock className="text-gray-600 mr-3" size={20} />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Contraseña"
                className="bg-transparent w-full outline-none text-base"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff size={20} className="text-gray-600" />
                ) : (
                  <Eye size={20} className="text-gray-600" />
                )}
              </button>
            </div>

            {/* Botón */}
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