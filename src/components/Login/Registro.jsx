import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { User, Mail, Lock, Building, Eye, EyeOff } from "lucide-react";
import Logo from "../../assets/logo/logo.png";

const Registro = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    nombre: "",
    correo: "",
    password: "",
    fraccionamiento: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Solo maquetado por ahora
    navigate("/home");
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#1f2c3a] to-[#0f1a25]">
      
      <div className="w-full bg-[#2c3e50] py-6 shadow-md"></div>

      <div className="flex flex-1 items-center justify-center px-4">
        
        <div className="bg-gray-100 w-full max-w-md md:max-w-lg rounded-3xl shadow-2xl p-10 relative">

          {/* Logo */}
          <div className="flex justify-center mb-6">
            <img src={Logo} alt="logo" className="w-32 h-32 object-contain" />
          </div>

          <h2 className="text-center text-2xl font-semibold text-gray-800 mb-6">
            Crear cuenta
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Nombre */}
            <div className="flex items-center bg-gray-300 rounded-full px-6 py-3">
              <User className="text-gray-600 mr-3" size={20} />
              <input
                type="text"
                name="nombre"
                placeholder="Nombre completo"
                className="bg-transparent w-full outline-none text-base"
                onChange={handleChange}
              />
            </div>

            {/* Correo */}
            <div className="flex items-center bg-gray-300 rounded-full px-6 py-3">
              <Mail className="text-gray-600 mr-3" size={20} />
              <input
                type="email"
                name="correo"
                placeholder="Correo electrónico"
                className="bg-transparent w-full outline-none text-base"
                onChange={handleChange}
              />
            </div>

            {/* Fraccionamiento */}
            <div className="flex items-center bg-gray-300 rounded-full px-6 py-3">
              <Building className="text-gray-600 mr-3" size={20} />
              <input
                type="text"
                name="fraccionamiento"
                placeholder="Nombre del fraccionamiento"
                className="bg-transparent w-full outline-none text-base"
                onChange={handleChange}
              />
            </div>

            {/* Contraseña */}
            <div className="flex items-center bg-gray-300 rounded-full px-6 py-3">
              <Lock className="text-gray-600 mr-3" size={20} />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Contraseña"
                className="bg-transparent w-full outline-none text-base"
                onChange={handleChange}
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
              Registrarse
            </button>
          </form>

          <p className="text-center text-base text-gray-700 mt-6">
            ¿Ya tienes cuenta?{" "}
            <span
              onClick={() => navigate("/login")}
              className="font-semibold cursor-pointer hover:underline"
            >
              Iniciar sesión
            </span>
          </p>

        </div>
      </div>
    </div>
  );
};

export default Registro;