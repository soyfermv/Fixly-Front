import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle, XCircle } from "lucide-react";
import axios from "axios";
import Logo from "../../assets/logo/logo.png";

const CorreoVerificado = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState(() => searchParams.get("id") && searchParams.get("hash") ? "cargando" : "invalido");

  useEffect(() => {
    //Es una medida de seguridad para que nadie pueda
    //  verificar el correo de otra persona simplemente cambiando el id en la URL.  
    const id = searchParams.get("id");
    const hash = searchParams.get("hash");

    if (id && hash) {
      axios.get(`${import.meta.env.VITE_API_URL}/api/auth/email/verify/${id}/${hash}`)
        .then(() => setStatus("exitoso"))
        .catch(() => setStatus("invalido"));
    }
  }, [searchParams]);

  useEffect(() => {
    if (status === "exitoso") {
      const timer = setTimeout(() => window.close(), 3000);
      return () => clearTimeout(timer);
    }
  }, [status]);

  if (status === "cargando") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#1f2c3a] to-[#0f1a25]">
        <p className="text-white text-lg">Verificando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#1f2c3a] to-[#0f1a25]">
      <div className="flex flex-1 items-center justify-center px-4">
        <div className="bg-gray-100 w-full max-w-md rounded-3xl shadow-2xl p-10 flex flex-col items-center">

          <img src={Logo} alt="logo" className="w-24 h-24 object-contain mb-6" />

          <div className={`rounded-full p-5 mb-6 ${status === "exitoso" ? "bg-green-100" : "bg-red-100"}`}>
            {status === "exitoso"
              ? <CheckCircle className="text-green-600" size={40} />
              : <XCircle className="text-red-500" size={40} />
            }
          </div>

          <h2 className="text-2xl font-semibold text-gray-800 mb-2 text-center">
            {status === "exitoso" ? "¡Correo verificado!" : "Enlace inválido"}
          </h2>

          <p className="text-gray-500 text-center text-sm mb-2">
            {status === "exitoso"
              ? "Tu cuenta ha sido activada correctamente."
              : "El enlace es inválido o ha expirado. Cierra esta pestaña y solicita uno nuevo."}
          </p>

          {status === "exitoso" && (
            <p className="text-gray-400 text-center text-xs">
              Esta pestaña se cerrará automáticamente...
            </p>
          )}

        </div>
      </div>
    </div>
  );
};

export default CorreoVerificado;