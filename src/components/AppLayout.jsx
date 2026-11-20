import AsyncButton from "./AsyncButton";
import React, { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Menu } from "lucide-react";
import Logo from "../assets/logo/logo.png";
import IconAdmin from "../assets/Carpeta-icons/icon-admin.png";
import IconFinanzas from "../assets/Carpeta-icons/icon-finanzas.png";
import IconFraccionamientos from "../assets/Carpeta-icons/icon-fraccionamiento.png";
import IconOperacion from "../assets/Carpeta-icons/icon-operacion.png";
import IconReportes from "../assets/Carpeta-icons/icon-reportes.png";
import MenuDesplegable from "./MenuDesplegable";
import { logoutService, getPerfil } from "../services/authServiceTemp";
import AdminPhotoModal from './AdminPhotoModal';
import { syncOwnProfile } from '../Utils/profileSession';
import { getInicialNombre } from "../helpers/helpers";
import NotificacionesCampana from "./Residente/View/Notificaciones/NotificacionesCampana";
import { usePlan } from "../context/usePlan";
import { precioPlan } from '../services/suscripcion';
import PushNotificationsButton from "./PushNotificationsButton";
import InstallPWAFloatingBanner from "./Residente/InstallPWAFloatingBanner";
import SeleccionarPlanModal from "./ViewPlanes/SeleccionarPlanModal";
import SoundPreferenceToggle from './SoundPreferenceToggle';


const menuMap = {
    admin: ["/usuarios", "/roles", "/status", "/acciones", "/permisos"],
    fracc: ["/residentes", "/lotes"],
    operacion: ["/bitacora", "/avisos"],
    reportes: ["/reportes"],
    finanzas: ["/pagos", "/concepto/pagos", "/cargo/pago"],
  };

const DashboardLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [user, setUser] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isPhotoOpen, setIsPhotoOpen] = useState(false);
  const [isPlanOpen, setIsPlanOpen] = useState(false);

  const { limpiarPlan, plan } = usePlan();
  const planActual = plan ? { nombre: plan.nombre, precio: precioPlan(plan.precio ?? 0) + (Number(plan.precio) > 0 ? '/mes' : ''), features: [] } : null;

  useEffect(() => {
    const usuarioGuardado = localStorage.getItem("usuario");
    if (usuarioGuardado) setUser(JSON.parse(usuarioGuardado));


  }, []);

  useEffect(() => {
    const update = event => setUser(event.detail);
    window.addEventListener('profile-updated', update);
    let active = true;
    getPerfil().then(({ data }) => { if (active) syncOwnProfile(data); }).catch(() => {});
    return () => { active = false; window.removeEventListener('profile-updated', update); };
  }, []);



  useEffect(() => {
    const path = location.pathname;
    for (const key in menuMap) {
      if (menuMap[key].some(route => path.startsWith(route))) {
        setSelectedMenu(key);
        break;
      }
    }
  }, [location.pathname]);

  const getTitulo = () => {
    const path = location.pathname;
    if (path.startsWith("/reportes/seguimiento")) return "Reportes Seguimiento";
    if (path.startsWith("/reportes")) return "Reportes";
    if (path === "/concepto/pagos") {
      const tab = searchParams.get('tab') || 'pagos';
      const titles = { pagos: "Pagos", cargos: "Cargo pago", conceptos: "Conceptos" };
      return `Finanzas / ${titles[tab]}`;
    }
    if (path === "/registro") return "Registro";
    if (path === "/login") return "Login";
    if (path === "/lotes") return "Lotes";
    if (path === "/residentes") return "Residentes";
    if (path === "/home") return "Home";
    if (path === "/usuarios") return "Usuarios";
    if (path === "/roles") return "Roles";
    if (path === "/permisos") return "Permisos";
    if (path === "/bitacora") return "Bitácora";
    if (path === "/avisos") return "Avisos";
    if (path === "/acciones") return "Servicios del Fraccionamiento";
    if (path === "/status") return "Proceso de pagos";
    if (path === "/fraccionamiento") return "Datos del Fraccionamiento";
    return "Inicio";
  };

  const getBreadcrumb = () => {
    const path = location.pathname;
    if (menuMap.admin.some(route => path.startsWith(route)))    return `ADMINISTRACIÓN / ${getTitulo().toUpperCase()}`;
    if (menuMap.fracc.some(route => path.startsWith(route)))    return `FRACCIONAMIENTO / ${getTitulo().toUpperCase()}`;
    if (menuMap.operacion.some(route => path.startsWith(route))) return `OPERACIÓN / ${getTitulo().toUpperCase()}`;
    if (menuMap.reportes.some(route => path.startsWith(route))) return `REPORTES / ${getTitulo().toUpperCase()}`;
    if (menuMap.finanzas.some(route => path.startsWith(route))) return `FINANZAS / ${getTitulo().toUpperCase()}`;
    return getTitulo().toUpperCase();
  };

  const handleLogout = async () => {
    try {
      await logoutService();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("usuario");
      localStorage.removeItem("email");
      setIsProfileOpen(false);
      setUser(null);
      navigate("/login");
      limpiarPlan();
    }
  };



  return (
    <div className="flex min-h-screen bg-gray-100 font-sans overflow-hidden">

      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-50 transform transition-all duration-300 ease-in-out
        lg:relative lg:translate-x-0
        ${isOpen ? "translate-x-0 w-64 md:w-72" : "-translate-x-full lg:translate-x-0 w-0 lg:w-20"}
        bg-[#403E3D] text-white flex flex-col shadow-2xl
      `}>
        {isOpen ? (
          <MenuDesplegable onClose={() => setIsOpen(false)} defaultActive={selectedMenu} />
        ) : (
          <div className="hidden lg:flex flex-col items-center py-6 h-full">
            <button onClick={() => setIsOpen(true)} className="p-3 hover:bg-white/10 rounded-xl mb-8">
              <Menu className="w-6 h-6" />
            </button>
            <img src={Logo} alt="Fixly" onClick={() => navigate("/home")} className="w-12 mb-10 object-contain cursor-pointer" />
            <nav className="flex flex-col gap-8 items-center flex-1">
              {[
                { icon: IconAdmin, key: "admin" },
                { icon: IconFraccionamientos, key: "fracc" },
                { icon: IconOperacion, key: "operacion" },
                { icon: IconReportes, key: "reportes" },
                { icon: IconFinanzas, key: "finanzas" }
              ].map((item, idx) => (
                <img
                  key={idx}
                  src={item.icon}
                  className={`w-7 h-7 cursor-pointer transition-transform ${selectedMenu === item.key ? "scale-125 opacity-100" : "opacity-70 hover:scale-110 hover:opacity-100"}`}
                  onClick={() => { setSelectedMenu(item.key); setIsOpen(true); }}
                />
              ))}
            </nav>
          </div>
        )}
      </aside>

      <div className="flex flex-col flex-1 h-screen overflow-hidden">
        <header className="h-16 md:h-20 bg-white px-4 md:px-8 flex justify-between items-center shadow-sm">
          <div className="flex items-center gap-4">
            <button className="lg:hidden p-2 hover:bg-gray-100 rounded-lg" onClick={() => setIsOpen(true)}>
              <Menu className="w-6 h-6 text-gray-700" />
            </button>
            <h1 className="hidden sm:block font-bold text-gray-400 text-sm md:text-base">
              <span className="text-[#1632A6] uppercase">{getBreadcrumb()}</span>
            </h1>
          </div>

          <div className="flex items-center gap-4">

            {/* ── BOTÓN PLAN ACTUAL ── */}
            {/* ── BOTÓN PLAN ACTUAL ── */}
{planActual && (
  <div className="relative group hidden md:block">
    <button
      onClick={() => setIsPlanOpen(true)}
      className="flex items-center gap-2 px-4 py-2 rounded-full border border-[#1632A6] text-[#1632A6] hover:bg-[#1632A6] hover:text-white transition-all duration-200 text-sm font-semibold group"
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="group-hover:stroke-white transition-colors">
        <path d="M7 11V3M3 7l4-4 4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
      Mejorar plan
    </button>

    {/* Tooltip al hover */}
    <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 p-4 opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 translate-y-1 group-hover:translate-y-0 z-50">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-1">Plan actual</p>
      <div className="flex items-center gap-2 mb-3">
        <span className="text-sm font-bold text-gray-800">{planActual.nombre}</span>
        <span className="text-xs text-gray-400">· {planActual.precio}</span>
      </div>
      <div className="flex flex-col gap-1.5">
        {planActual.features.map((f, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
              <svg width="8" height="8" viewBox="0 0 10 10">
                <path d="M2 5l2.5 2.5L8 3" stroke="#1632A6" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
              </svg>
            </div>
            <span className="text-xs text-gray-600">{f}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 pt-3 border-t border-gray-100">
        <p className="text-[10px] text-gray-400 text-center">Haz clic para cambiar de plan</p>
      </div>
    </div>
  </div>
)}

            <PushNotificationsButton />
            <NotificacionesCampana
              rutasTipo={{ reporte: "/reportes", aviso: "/home", pago: "/concepto/pagos" }}
              etiquetasBoton={{ reporte: "Ver reportes →", aviso: "Ver avisos →", pago: "Ver pagos →" }}
            />

            <div className="relative">
              <div
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-3 bg-gray-50 hover:bg-gray-100 p-1.5 pr-4 rounded-full cursor-pointer"
              >
                <div className="w-10 h-10 text-sm flex items-center justify-center rounded-full bg-[#1632A6] text-white font-bold">
                  {user?.foto_perfil ? <img src={user.foto_perfil} alt="Mi perfil" className="h-full w-full rounded-full object-cover" /> : getInicialNombre(user?.nombre)}
                </div>
                <span className="hidden sm:inline font-bold text-gray-700 text-sm">
                  {user?.nombre} {user?.apellido_paterno}
                </span>
              </div>

              {isProfileOpen && (
                <div className="absolute top-full right-0 mt-3 w-64 bg-white rounded-2xl shadow-2xl z-50">
                  <div className="p-6 text-center bg-gray-50 rounded-t-2xl">
                    <div className="w-16 h-16 text-2xl flex items-center justify-center rounded-full bg-[#1632A6] text-white font-bold mx-auto mb-3 border-4 border-white shadow-md">
                      {user?.foto_perfil ? <img src={user.foto_perfil} alt="Mi perfil" className="h-full w-full rounded-full object-cover" /> : getInicialNombre(user?.nombre)}
                    </div>
                    <h3 className="font-bold text-gray-800">
                      {user?.nombre} {user?.apellido_paterno} {user?.apellido_materno}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">{user?.email}</p>
                    <span className="inline-block mt-2 text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-medium">
                      {user?.rol || "Administrador"}
                    </span>
                  </div>
                  <div className="p-4">
                    <button onClick={() => { setIsProfileOpen(false); setIsPhotoOpen(true); }} className="mb-3 w-full rounded-full bg-blue-50 py-2 font-semibold text-[#1632A6] hover:bg-blue-100">Cambiar mi foto</button>
                    <div className="mb-3"><SoundPreferenceToggle compact /></div>
                    <AsyncButton loadingLabel="Saliendo..."
                      onClick={handleLogout}
                      className="w-full bg-red-500 hover:bg-red-600 text-white py-2 rounded-full font-semibold transition-all"
                    >
                      Cerrar sesión
                    </AsyncButton>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-gray-100">
          <div className="max-w-[1600px] mx-auto min-h-full">
            <InstallPWAFloatingBanner />
          <Outlet />
          </div>
        </main>
      </div>

      {/* Modal del plan */}
      {isPhotoOpen && <AdminPhotoModal user={user} onClose={() => setIsPhotoOpen(false)} />}
      <SeleccionarPlanModal
        isOpen={isPlanOpen}
        onClose={() => setIsPlanOpen(false)}
      />
    </div>
  );
};

export default DashboardLayout;
