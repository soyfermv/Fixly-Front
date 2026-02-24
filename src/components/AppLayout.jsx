import Logo from "../assets/logo/logo.png";
import IconAdmin from "../assets/Carpeta-icons/icon-admin.png";
import IconFinanzas from "../assets/Carpeta-icons/icon-finanzas.png";
import IconFraccionamientos from "../assets/Carpeta-icons/icon-fraccionamiento.png";
import IconOperacion from "../assets/Carpeta-icons/icon-operacion.png";
import IconReportes from "../assets/Carpeta-icons/icon-reportes.png";
import IconPerfil from "../assets/Carpeta-icons/perfil_imagen.png";
import { Bell, Menu } from "lucide-react";
import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import MenuDesplegable from "./MenuDesplegable";


<MenuDesplegable onClose={() => setIsOpen(false)} />

const DashboardLayout = ({ }) => {
  const location = useLocation();

  const getTitulo = () => {
    switch (location.pathname) {
      case "/home": return "Home";
      case "/usuarios": return "Usuarios";
      case "/roles": return "Roles";
      case "/bitacoras": return "Bitácoras";
      case "/avisos": return "Avisos";
      case "/pagos": return "Pagos";
      case "/acciones": return "Tipo de pagos";
      case "/status": return "Proceso de pagos";
      case "/reportes": return "Reportes";
      case "/reportes/seguimiento": return "Reportes-seguimiento";
      default: return "Inicio";
    }
  };

  const [isOpen, setIsOpen] = useState(false); // Sidebar
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false); // Dropdown perfil

  const handleLogout = () => {
    console.log("Cerrar sesión ejecutado");
    setIsProfileOpen(false);
    // Aquí agregar lógica real de logout
  };

  return (
    <div className="flex min-h-screen bg-gray-100">

      {/* SIDEBAR */}
      {isOpen ? (
        <MenuDesplegable
          onClose={() => setIsOpen(false)}
          defaultActive={selectedMenu}
        />
      ) : (
        <div className="hidden lg:flex w-20 bg-[#403E3D] text-white flex-col items-center py-6 transition-all duration-300">
          {/* Botón hamburguesa */}
          <div className="w-full flex justify-end px-4 mb-6">
            <button onClick={() => setIsOpen(true)}>
              <Menu className="w-6 h-6 cursor-pointer" />
            </button>
          </div>

          {/* Logo */}
          <div className="mb-10">
            <img src={Logo} alt="Fixly Logo" className="w-16" />
          </div>

          {/* Icons */}
          <div className="flex flex-col gap-10 items-center">
            <img src={IconAdmin} className="w-8 cursor-pointer hover:scale-110 transition" onClick={() => { setSelectedMenu("admin"); setIsOpen(true); }} />
            <img src={IconFraccionamientos} className="w-8 cursor-pointer hover:scale-110 transition" onClick={() => { setSelectedMenu("fracc"); setIsOpen(true); }} />
            <img src={IconOperacion} className="w-8 cursor-pointer hover:scale-110 transition" onClick={() => { setSelectedMenu("operacion"); setIsOpen(true); }} />
            <img src={IconReportes} className="w-8 cursor-pointer hover:scale-110 transition" onClick={() => { setSelectedMenu("reportes"); setIsOpen(true); }} />
            <img src={IconFinanzas} className="w-8 cursor-pointer hover:scale-110 transition" onClick={() => { setSelectedMenu("finanzas"); setIsOpen(true); }} />
          </div>
        </div>
      )}

      {/* CONTENIDO */}
      <div className="flex flex-col flex-1">

        {/* TOPBAR */}
        <div className="h-16 bg-white px-4 sm:px-6 flex justify-between items-center shadow-sm relative">

          {/* Botón hamburguesa móvil */}
          <button className="lg:hidden" onClick={() => setIsOpen(true)}>
            <Menu className="w-6 h-6 text-gray-700" />
          </button>

          <div className="font-semibold text-gray-700 text-sm sm:text-base">
            Dashboard / {getTitulo()}
          </div>

          <div className="flex items-center gap-3 sm:gap-4 relative">

            {/* Buscador */}
            <div className="hidden sm:flex items-center bg-gray-100 rounded-lg px-3 py-1 w-40 md:w-56">
              <input type="text" placeholder="Buscar..." className="bg-transparent outline-none text-sm w-full" />
            </div>

            <button className="p-2 rounded-full hover:bg-gray-100 transition">
              <Bell className="w-5 h-5 sm:w-6 sm:h-6 text-gray-500 hover:text-gray-700" />
            </button>

            {/* Avatar + Nombre */}
            <div
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-2 bg-gray-100 rounded-full px-3 py-1 cursor-pointer hover:bg-gray-200 transition"
            >
              <img src={IconPerfil} alt="avatar" className="w-8 h-8 sm:w-9 sm:h-9 rounded-full" />
              <span className="font-medium text-gray-700 text-sm sm:text-base">
                Juan Pérez
              </span>
            </div>

            {/* Dropdown perfil */}
            {isProfileOpen && (
              <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-2xl shadow-lg border border-gray-200 z-50">
                <div className="flex flex-col items-center py-4 px-4 gap-2 border-b border-gray-100">
                  <img src={IconPerfil} className="w-16 h-16 rounded-full" />
                  <h3 className="font-bold text-gray-800">Juan Pérez</h3>
                  <p className="text-gray-500 text-sm">juan.perez@ejemplo.com</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-3 hover:bg-red-50 text-red-600 font-semibold rounded-b-2xl transition"
                >
                  Cerrar sesión
                </button>
              </div>
            )}

          </div>
        </div>

        {/* ÁREA PRINCIPAL */}
        <div className="flex-1 p-4 sm:p-6">
          <div className="bg-gray-200 rounded-2xl sm:rounded-3xl shadow-sm w-full min-h-full">
            <div className="p-4 sm:p-6 h-full">
              <Outlet />
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default DashboardLayout;
