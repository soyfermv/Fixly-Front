import React, { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Bell, Menu, X, Search } from "lucide-react";
import Logo from "../assets/logo/logo.png";
import IconAdmin from "../assets/Carpeta-icons/icon-admin.png";
import IconFinanzas from "../assets/Carpeta-icons/icon-finanzas.png";
import IconFraccionamientos from "../assets/Carpeta-icons/icon-fraccionamiento.png";
import IconOperacion from "../assets/Carpeta-icons/icon-operacion.png";
import IconReportes from "../assets/Carpeta-icons/icon-reportes.png";
import IconPerfil from "../assets/Carpeta-icons/perfil_imagen.png";
import MenuDesplegable from "./MenuDesplegable";

const DashboardLayout = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false); // Sidebar expandido
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const getTitulo = () => {
    switch (location.pathname) {
      case "/registro": return "Registro";
      case "/login": return "Login";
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

  const handleLogout = () => {
    console.log("Cerrar sesión ejecutado");
    setIsProfileOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans overflow-hidden">
      
      {/* OVERLAY PARA MÓVIL (Se muestra cuando el menú está abierto) */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* SIDEBAR DINÁMICO */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 transform transition-all duration-300 ease-in-out
        lg:relative lg:translate-x-0
        ${isOpen ? "translate-x-0 w-64 md:w-72" : "-translate-x-full lg:translate-x-0 w-0 lg:w-20"}
        bg-[#403E3D] text-white flex flex-col shadow-2xl
      `}>
        
        {isOpen ? (
          <MenuDesplegable
            onClose={() => setIsOpen(false)}
            defaultActive={selectedMenu}
          />
        ) : (
          <div className="hidden lg:flex flex-col items-center py-6 h-full">
            {/* Botón expandir */}
            <button 
              onClick={() => setIsOpen(true)}
              className="p-3 hover:bg-white/10 rounded-xl transition-colors mb-8"
            >
              <Menu className="w-6 h-6" />
            </button>
          <a>
            <img src={Logo} alt="Fixly" className="w-12 mb-10 object-contain" />
          </a>
            

            {/* Iconos Rápidos */}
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
                  className="w-7 h-7 cursor-pointer hover:scale-125 transition-transform opacity-80 hover:opacity-100" 
                  onClick={() => { setSelectedMenu(item.key); setIsOpen(true); }}
                />
              ))}
            </nav>
          </div>
        )}
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <div className="flex flex-col flex-1 h-screen overflow-hidden">

        {/* TOPBAR */}
        <header className="h-16 md:h-20 bg-white border-b border-gray-100 px-4 md:px-8 flex justify-between items-center z-30 shadow-sm">
          
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition" 
              onClick={() => setIsOpen(true)}
            >
              <Menu className="w-6 h-6 text-gray-700" />
            </button>
            <h1 className="hidden sm:block font-bold text-gray-400 text-sm md:text-base tracking-wide">
              DASHBOARD / <span className="text-[#1632A6] uppercase">{getTitulo()}</span>
            </h1>
          </div>

          <div className="flex items-center gap-2 md:gap-5">
            {/* Buscador responsivo */}
            <div className="hidden md:flex items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 w-64 focus-within:border-[#1632A6] transition-all">
              <Search className="w-4 h-4 text-gray-400 mr-2" />
              <input type="text" placeholder="Buscar..." className="bg-transparent outline-none text-sm w-full text-gray-600" />
            </div>

            <button className="p-2.5 relative text-gray-400 hover:text-[#1632A6] hover:bg-blue-50 rounded-full transition">
              <Bell className="w-5 h-5 md:w-6 md:h-6" />
              <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>

            {/* Perfil */}
            <div className="relative">
              <div
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2 md:gap-3 bg-gray-50 hover:bg-gray-100 p-1.5 md:pr-4 rounded-full cursor-pointer transition border border-transparent hover:border-gray-200"
              >
                <img src={IconPerfil} alt="avatar" className="w-8 h-8 md:w-10 md:h-10 rounded-full object-cover shadow-sm" />
                <span className="hidden sm:inline-block font-bold text-gray-700 text-sm">
                  Juan Pérez
                </span>
              </div>

              {/* Dropdown Perfil */}
              {isProfileOpen && (
                <div className="absolute top-full right-0 mt-3 w-64 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
                  <div className="p-6 text-center border-b border-gray-50 bg-gray-50/50">
                    <img src={IconPerfil} className="w-16 h-16 rounded-full mx-auto mb-3 border-4 border-white shadow-md" />
                    <h3 className="font-bold text-gray-800">Juan Pérez</h3>
                    <p className="text-xs text-gray-500 font-medium">juan.perez@fixly.mx</p>
                  </div>
                  <div className="p-2">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 hover:bg-red-50 text-red-600 font-bold rounded-xl transition-colors"
                    >
                      Cerrar sesión
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* ÁREA DE CONTENIDO (Scroll independiente) */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-gray-100">
          <div className="max-w-[1600px] mx-auto min-h-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
