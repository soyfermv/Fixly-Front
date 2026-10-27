import AsyncButton from "../AsyncButton";
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Mail, RefreshCw, CheckCircle } from "lucide-react";
import axios from "axios";
import Logo from "../../assets/logo/logo.png";

const VerificarCorreo = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [segundos, setSegundos] = useState(60);
  const [reenviando, setReenviando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [verificado, setVerificado] = useState(false);
  const email = localStorage.getItem("email") || "tu correo";
  const token = localStorage.getItem("token");

  // Detecta si el backend redirigió con ?status=verificado
  useEffect(() => {
    const status = searchParams.get("status");
    if (status === "verificado" || status === "ya_verificado") {
      setVerificado(true);
      setTimeout(() => navigate("/login"), 3000);
    }
    if (status === "invalido") {
      setMensaje("El enlace es inválido o ha expirado.");
    }
  }, [navigate, searchParams]);

  // Polling — pregunta cada 5 segundos si ya verificó
  useEffect(() => {
    if (verificado) return;
    const interval = setInterval(async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/auth/email/check`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.verificado) {
          setVerificado(true);
          clearInterval(interval);
          setTimeout(() => navigate("/login"), 3000);
        }
      } catch (err) {
        console.error(err);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [verificado, navigate, token]);

  // Contador para reenviar
  useEffect(() => {
    if (segundos === 0 || verificado) return;
    const timer = setTimeout(() => setSegundos(segundos - 1), 1000);
    return () => clearTimeout(timer);
  }, [segundos, verificado]);

  const handleReenviar = async () => {
    setReenviando(true);
    setMensaje("");
    try {
      await axios.post(
        `${import.meta.env.VITE_API_URL}/api/auth/email/resend`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMensaje("¡Correo reenviado! Revisa tu bandeja.");
      setSegundos(60);
    } catch {
      setMensaje("Error al reenviar. Intenta de nuevo.");
    } finally {
      setReenviando(false);
    }
  };

  if (verificado) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#1f2c3a] to-[#0f1a25]">
        <div className="flex flex-1 items-center justify-center px-4">
          <div className="bg-gray-100 w-full max-w-md rounded-3xl shadow-2xl p-10 flex flex-col items-center">
            <img src={Logo} alt="logo" className="w-24 h-24 object-contain mb-6" />
            <div className="bg-green-100 rounded-full p-5 mb-6">
              <CheckCircle className="text-green-600" size={40} />
            </div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-2 text-center">
              ¡Correo verificado!
            </h2>
            <p className="text-gray-500 text-center text-sm mb-2">
              Tu cuenta ha sido activada correctamente.
            </p>
            <p className="text-gray-400 text-center text-xs">
              Redirigiendo al inicio de sesión...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#1f2c3a] to-[#0f1a25]">
      <div className="flex flex-1 items-center justify-center px-4">
        <div className="bg-gray-100 w-full max-w-md rounded-3xl shadow-2xl p-10 flex flex-col items-center">
          <img src={Logo} alt="logo" className="w-24 h-24 object-contain mb-6" />
          <div className="bg-blue-100 rounded-full p-5 mb-6">
            <Mail className="text-blue-700" size={40} />
          </div>
          <h2 className="text-2xl font-semibold text-gray-800 mb-2 text-center">
            Verifica tu correo
          </h2>
          <p className="text-gray-500 text-center text-sm mb-1">
            Enviamos un enlace de verificación a:
          </p>
          <p className="text-blue-700 font-semibold text-center text-sm mb-6">
            {email}
          </p>
          <p className="text-gray-500 text-center text-sm mb-6">
            Haz clic en el enlace del correo para activar tu cuenta.
            Si no lo ves, revisa tu carpeta de spam.
          </p>
          {mensaje && (
            <p className={`text-sm text-center mb-4 ${mensaje.includes("inválido") ? "text-red-500" : "text-green-600"}`}>
              {mensaje}
            </p>
          )}
          <AsyncButton loadingLabel="Procesando..."
            onClick={handleReenviar}
            disabled={segundos > 0 || reenviando}
            className={`flex items-center gap-2 w-full justify-center py-3 rounded-xl text-base font-semibold transition mb-4
              ${segundos > 0 || reenviando
                ? "bg-gray-300 text-gray-400 cursor-not-allowed"
                : "bg-blue-700 text-white hover:bg-blue-800"
              }`}
          >
            <RefreshCw size={18} className={reenviando ? "animate-spin" : ""} />
            {reenviando
              ? "Reenviando..."
              : segundos > 0
              ? `Reenviar en ${segundos}s`
              : "Reenviar correo"}
          </AsyncButton>
          <p className="text-sm text-gray-500">
            ¿Correo equivocado?{" "}
            <span
              onClick={() => navigate("/registro")}
              className="text-blue-700 font-semibold cursor-pointer hover:underline"
            >
              Cambiar correo
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default VerificarCorreo;