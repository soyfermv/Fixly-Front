import React, { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Bell, Menu, Search } from "lucide-react";
import Logo from "../assets/logo/logo.png";
import IconAdmin from "../assets/Carpeta-icons/icon-admin.png";
import IconFinanzas from "../assets/Carpeta-icons/icon-finanzas.png";
import IconFraccionamientos from "../assets/Carpeta-icons/icon-fraccionamiento.png";
import IconOperacion from "../assets/Carpeta-icons/icon-operacion.png";
import IconReportes from "../assets/Carpeta-icons/icon-reportes.png";
import IconPerfil from "../assets/Carpeta-icons/perfil_imagen.png";
import MenuDesplegable from "./MenuDesplegable";
import { LOGIN_DATA } from "../data/mockData";


const DashboardLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    setUser(LOGIN_DATA[0]); // simulación
  }, []);
  //  MAPA DE RUTAS
  const menuMap = {
    admin: ["/usuarios", "/roles", "/status", "/acciones", "/permisos"],
    fracc: ["/residentes", "/lotes"],
    operacion: ["/bitacora", "/avisos"],
    reportes: ["/reportes"],
    finanzas: ["/pagos", "/concepto/pagos", "/cargo/pago"],

  };

  // Sirve para poder dejar la vista aun asi lo cambie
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
    switch (location.pathname) {
      case "/registro": return "Registro";
      case "/login": return "Login";
      case "/lotes": return "Lotes";
      case "/residentes": return "Residentes";
      case "/home": return "Home";
      case "/usuarios": return "Usuarios";
      case "/roles": return "Roles";
      case "/permisos": return "Permisos";
      case "/bitacora": return "Bitácora";
      case "/avisos": return "Avisos";
      case "/pagos": return "Pagos";
      case "/concepto/pagos": return "Concepto Pagos";
      case "/cargo/pago": return "Cargo Pagos";
      case "/acciones": return "Servicios del Fraccionamiento";
      case "/status": return "Proceso de pagos";
      case "/reportes": return "Informes";
      case "/reportes/seguimiento": return "Reportes Seguimiento";
      default: return "Inicio";
    }
  };

  const getBreadcrumb = () => {
    const path = location.pathname;

    if (menuMap.admin.some(route => path.startsWith(route)))
      return `ADMINISTRACIÓN / ${getTitulo().toUpperCase()}`;

    if (menuMap.fracc.some(route => path.startsWith(route)))
      return `FRACCIONAMIENTO / ${getTitulo().toUpperCase()}`;

    if (menuMap.operacion.some(route => path.startsWith(route)))
      return `OPERACIÓN / ${getTitulo().toUpperCase()}`;

    if (menuMap.reportes.some(route => path.startsWith(route)))
      return `REPORTES / ${getTitulo().toUpperCase()}`;

    if (menuMap.finanzas.some(route => path.startsWith(route)))
      return `FINANZAS / ${getTitulo().toUpperCase()}`;

    return getTitulo().toUpperCase();
  };

  const handleLogout = () => {
    console.log("Cerrar sesión ejecutado");
    setIsProfileOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans overflow-hidden">

      {/* OVERLAY MOBILE */}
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

            <button
              onClick={() => setIsOpen(true)}
              className="p-3 hover:bg-white/10 rounded-xl mb-8"
            >
              <Menu className="w-6 h-6" />
            </button>

            <img
              src={Logo}
              alt="Fixly"
              onClick={() => navigate("/home")}
              className="w-12 mb-10 object-contain cursor-pointer" />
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
                  className={`w-7 h-7 cursor-pointer transition-transform ${selectedMenu === item.key
                    ? "scale-125 opacity-100"
                    : "opacity-70 hover:scale-110 hover:opacity-100"
                    }`}
                  onClick={() => {
                    setSelectedMenu(item.key);
                    setIsOpen(true);
                  }}
                />
              ))}
            </nav>
          </div>
        )}
      </aside>

      {/* CONTENIDO */}
      <div className="flex flex-col flex-1 h-screen overflow-hidden">

        {/* TOPBAR */}
        <header className="h-16 md:h-20 bg-white px-4 md:px-8 flex justify-between items-center shadow-sm">

          <div className="flex items-center gap-4">
            <button
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
              onClick={() => setIsOpen(true)}
            >
              <Menu className="w-6 h-6 text-gray-700" />
            </button>

            <h1 className="hidden sm:block font-bold text-gray-400 text-sm md:text-base">
              <span className="text-[#1632A6] uppercase">{getBreadcrumb()}</span>
            </h1>
          </div>

          <div className="flex items-center gap-5">

            {/* SEARCH
            <div className="hidden md:flex items-center bg-gray-50  px-4 py-2 w-64">
              <Search className="w-4 h-4 text-gray-400 mr-2" />
              <input type="text" placeholder="Buscar..." className="bg-transparent outline-none text-sm w-full text-gray-600" />
            </div>
 
            <button className="p-2.5 relative text-gray-400 hover:text-[#1632A6] hover:bg-blue-50 rounded-full">
              <Bell className="w-6 h-6" />
              <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
             */}
            {/*CERRAR SESION
            con el signo de pregunta hace que si user existe se redneriza pero si no existe no da error en la pagina*/}
            <div className="relative">
              <div
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-3 bg-gray-50 hover:bg-gray-100 p-1.5 pr-4 rounded-full cursor-pointer"
              >
                <img
                  src={IconPerfil}
                  alt="avatar"
                  className="w-10 h-10 rounded-full object-cover"
                />

                <span className="hidden sm:inline font-bold text-gray-700 text-sm">
                  {user?.nombre}
                </span>
              </div>

              {isProfileOpen && (
                <div className="absolute top-full right-0 mt-3 w-64 bg-white rounded-2xl shadow-2xl z-50">
                  <div className="p-6 text-center bg-gray-50">
                    <img
                      src={IconPerfil}
                      className="w-16 h-16 rounded-full mx-auto mb-3 border-4 border-white shadow-md"
                      alt="avatar"
                    />

                    <h3 className="font-bold text-gray-800">

                      {user?.nombre}
                    </h3>

                    <p className="text-xs text-gray-500">
                      {user?.correo}
                    </p>
                  </div>

                  <div className="p-2">
                    <button
                      onClick={() => {
                        setIsProfileOpen(false); // cierra el dropdown
                        setUser(null);            // opcional: limpia el usuario
                        navigate("/login");       // redirige al login
                      }}
                      className="w-full bg-red-500 hover:bg-red-600 text-white py-2 rounded-full font-semibold transition-all mt-4"
                    >
                      Cerrar sesión
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </header>

        {/* MAIN */}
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