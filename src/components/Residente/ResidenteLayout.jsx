import React, { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { 
  Menu, Home, ClipboardList, CreditCard, User, X, LogOut, ChevronDown 
} from "lucide-react";
import Logo from "../../assets/logo/logo.png";
import { logoutService } from "../../services/authServiceTemp";
import { getInicialNombre } from "../../helpers/helpers";
import NotificacionesCampana from "./View/Notificaciones/NotificacionesCampana";
import InstallPWAFloatingBanner from "./InstallPWAFloatingBanner";
import api from "../../services/Api";

// Helper para convertir la clave pública VAPID de base64 a Uint8Array
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

const ResidenteLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(null);
  const [fraccionamiento, setFraccionamiento] = useState(null);
  const [lote, setLote] = useState(null); 
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState("inicio");

  useEffect(() => {
    const cargarUsuario = () => {
      const usuarioGuardado = localStorage.getItem("usuario");
      const fracGuardado = localStorage.getItem("fraccionamiento");
      const loteGuardado = localStorage.getItem("lote");

      if (usuarioGuardado) setUser(JSON.parse(usuarioGuardado));
      if (fracGuardado) setFraccionamiento(JSON.parse(fracGuardado));
      if (loteGuardado) setLote(JSON.parse(loteGuardado));
    };

    cargarUsuario();

    window.addEventListener('perfil-actualizado', cargarUsuario);
    return () => window.removeEventListener('perfil-actualizado', cargarUsuario);
  }, []);

  // ── Suscripción automática a Notificaciones WebPush ────────────────
  useEffect(() => {
    const suscribirNotificaciones = async () => {
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;

      try {
        // Solicitar permisos al usuario
        const permission = await Notification.requestPermission();
        if (permission !== 'granted') return;

        const registration = await navigator.serviceWorker.ready;
        const publicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;

        if (!publicKey) {
          console.warn("Falta VITE_VAPID_PUBLIC_KEY en las variables de entorno.");
          return;
        }

        // Crear o recuperar la suscripción activa
        let subscription = await registration.pushManager.getSubscription();
        if (!subscription) {
          subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(publicKey)
          });
        }

        // Enviar credenciales al backend en Render
        await api.post('/push/subscribe', subscription);
      } catch (error) {
        console.error("Error al registrar la suscripción WebPush:", error);
      }
    };

    suscribirNotificaciones();
  }, []);

  useEffect(() => {
    const path = location.pathname;
    if (path.includes("/residente/home")) setSelectedMenu("inicio");
    else if (path.includes("/residente/reportes")) setSelectedMenu("reportes");
    else if (path.includes("/residente/pagos")) setSelectedMenu("pagos");
    else if (path.includes("/residente/perfil")) setSelectedMenu("perfil");
  }, [location.pathname]);

  const handleNavigation = (path, key) => {
    setSelectedMenu(key);
    navigate(path);
    setIsOpen(false);
    setIsProfileOpen(false);
  };

  const handleLogout = async () => {
    try {
      await logoutService();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    } finally {
      localStorage.clear();
      setUser(null);
      setLote(null); 
      navigate("/login");
    }
  };

  const Avatar = ({ className, textClass }) => (
    <div className={`rounded-full overflow-hidden bg-blue-600 flex items-center justify-center text-white font-bold ${className}`}>
      {user?.foto_perfil ? (
        <img src={user.foto_perfil} alt="foto" className="w-full h-full object-cover" />
      ) : (
        <span className={textClass}>{getInicialNombre(user?.nombre)}</span>
      )}
    </div>
  );

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">

      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 transform transition-all duration-300 ease-in-out
        lg:relative lg:translate-x-0
        ${isOpen ? "translate-x-0 w-64" : "-translate-x-full lg:translate-x-0 lg:w-72"}
        bg-gradient-to-b from-slate-900 to-slate-800 text-white flex flex-col shadow-2xl
      `}>
        <div className="p-6 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={Logo} alt="Logo" className="w-10 h-10 object-contain" />
            <div className="min-w-0">
              <p className="font-bold text-sm">Fixly</p>
              <p className="text-xs text-slate-400 truncate">{fraccionamiento?.nombre}</p>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="lg:hidden p-2 hover:bg-slate-700 rounded-lg">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {[
            { key: "inicio", label: "Inicio", icon: Home, path: "/residente/home" },
            { key: "reportes", label: "Mis reportes", icon: ClipboardList, path: "/residente/reportes" },
            { key: "pagos", label: "Mis pagos", icon: CreditCard, path: "/residente/pagos" },
            { key: "perfil", label: "Mi perfil", icon: User, path: "/residente/perfil" },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => handleNavigation(item.path, item.key)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                selectedMenu === item.key
                  ? "bg-blue-600 text-white shadow-lg"
                  : "text-slate-300 hover:bg-slate-700 hover:text-white"
              }`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <span className="font-medium text-sm">{item.label}</span>
              {selectedMenu === item.key && <div className="w-2 h-2 bg-white rounded-full ml-auto" />}
            </button>
          ))}
        </nav>
      </aside>

      <div className="flex flex-col flex-1 h-screen overflow-hidden">
        <header className="h-16 md:h-20 bg-white px-4 md:px-8 flex justify-between items-center shadow-sm border-b border-slate-200 z-30">
          <div className="flex items-center gap-4">
            <button className="lg:hidden p-2 hover:bg-slate-100 rounded-lg transition" onClick={() => setIsOpen(true)}>
              <Menu className="w-6 h-6 text-slate-700" />
            </button>
            <div>
              <h1 className="hidden sm:block font-bold text-slate-900 text-sm md:text-base">
                {fraccionamiento?.nombre || "Mi fraccionamiento"}
              </h1>
              <p className="text-xs text-slate-500">Bienvenido a tu portal</p>
            </div>
          </div>

          <div className="flex items-center gap-3">

            {/* ── Campana de notificaciones ── */}
            <NotificacionesCampana
              rutasTipo={{
                reporte: "/residente/reportes",
                aviso: "/residente/home",
                pago: "/residente/pagos",
              }}
              etiquetasBoton={{
                reporte: "Ver mis reportes →",
                aviso: "Ver avisos →",
                pago: "Ver mis pagos →",
              }}
            />

            {/* ── Dropdown de perfil ── */}
            <div className="relative">
              <div
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-3 bg-slate-50 hover:bg-slate-100 px-3 py-2 md:px-4 md:py-2 rounded-full cursor-pointer border border-slate-200 transition-all"
              >
                <Avatar className="w-8 h-8 md:w-10 md:h-10 shadow-inner" textClass="text-xs md:text-sm" />
                <span className="hidden sm:inline font-semibold text-slate-900 text-sm">
                  {user?.nombre}
                </span>
                <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${isProfileOpen ? "rotate-180" : ""}`} />
              </div>

              {isProfileOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)} />
                  <div className="absolute top-full right-0 mt-3 w-72 bg-white rounded-xl shadow-2xl z-50 border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                    <div className="p-6 text-center bg-slate-50 border-b border-slate-100">
                      <Avatar className="w-16 h-16 mx-auto mb-3 border-4 border-white shadow-md" textClass="text-2xl" />
                      <h3 className="font-bold text-slate-900 capitalize">
                        {user?.nombre} {user?.apellido_paterno}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">{user?.email}</p>
                      <span className="inline-block mt-2 text-xs bg-blue-100 text-blue-700 px-3 py-0.5 rounded-full font-medium">
                        Residente
                      </span>
                    </div>
                    
                    <div className="p-2">
                      <button
                        onClick={() => handleNavigation("/residente/perfil", "perfil")}
                        className="w-full flex items-center gap-3 px-4 py-3 text-slate-700 hover:bg-slate-50 rounded-lg transition text-left font-medium"
                      >
                        <User className="w-5 h-5 text-slate-400" />
                        Ver perfil completo
                      </button>
                      
                      <div className="border-t border-slate-100 my-1" />
                      
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition text-left font-medium"
                      >
                        <LogOut className="w-5 h-5" />
                        Cerrar sesión
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-slate-50 p-4 md:p-8">
          <div className="max-w-6xl mx-auto">
            <Outlet context={{ user, fraccionamiento, lote }} />
          </div>
        </main>
      </div>

      {/* ── Banner emergente flotante para instalar PWA ── */}
      <InstallPWAFloatingBanner />

    </div>
  );
};

export default ResidenteLayout;
