import { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Menu, Home, ClipboardList, CreditCard, User, Bell } from "lucide-react";
import Logo from "../../assets/logo/logo.png";
import { logoutService } from "../../services/authServiceTemp";
import { getInicialNombre } from "../../helpers/helpers";
import MenuResidente from "./MenuResidente";

const ResidenteLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [fraccionamiento, setFraccionamiento] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState(null);

  useEffect(() => {
    const usuarioGuardado = localStorage.getItem("usuario");
    const fracGuardado = localStorage.getItem("fraccionamiento");
    if (usuarioGuardado) setUser(JSON.parse(usuarioGuardado));
    if (fracGuardado) setFraccionamiento(JSON.parse(fracGuardado));
  }, []);

  const menuMap = {
    inicio:   ["/residente/home"],
    reportes: ["/residente/reportes", "/residente/nuevo-reporte"],
    pagos:    ["/residente/pagos"],
    perfil:   ["/residente/perfil"],
  };

  useEffect(() => {
    const path = location.pathname;
    for (const key in menuMap) {
      if (menuMap[key].some(route => path.startsWith(route))) {
        setSelectedMenu(key);
        break;
      }
    }
  }, [location.pathname]);

 const navItems = [
  { icon: Home,          label: "Inicio",   menuKey: "inicioResi",   path: "/residente/home" },
  { icon: ClipboardList, label: "Mis reportes", menuKey: "reportes" },
  { icon: CreditCard,    label: "Mis pagos",    menuKey: "pagos" },
  { icon: User,          label: "Mi perfil",    menuKey: "perfil" },
];

  const isActive = (menuKey) => selectedMenu === menuKey;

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
   }
 };

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans overflow-hidden">

      {/* Overlay móvil */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar escritorio */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 transform transition-all duration-300 ease-in-out
        lg:relative lg:translate-x-0
        ${isOpen ? "translate-x-0 w-64 md:w-72" : "-translate-x-full lg:translate-x-0 w-0 lg:w-20"}
        bg-[#1e3a6e] text-white flex flex-col shadow-2xl
      `}>
        {isOpen ? (
          <MenuResidente
            onClose={() => setIsOpen(false)}
            defaultActive={selectedMenu}
          />
        ) : (
          <div className="hidden lg:flex flex-col items-center py-6 h-full">
            <button
              onClick={() => setIsOpen(true)}
              className="p-3 hover:bg-white/10 rounded-xl mb-6"
            >
              <Menu className="w-6 h-6" />
            </button>

            <img
              src={Logo}
              alt="Fixly"
              onClick={() => navigate("/residente/home")}
              className="w-12 mb-8 object-contain cursor-pointer"
            />

            <nav className="flex flex-col gap-6 items-center flex-1">
              {navItems.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <button
                    key={idx}
                    onClick={() => {
                      setSelectedMenu(item.menuKey);
                      setIsOpen(true);
                    }}
                    className={`p-2 rounded-xl transition-all ${
                      isActive(item.menuKey)
                        ? "bg-white/20 scale-125 opacity-100"
                        : "opacity-70 hover:scale-110 hover:opacity-100"
                    }`}
                    title={item.label}
                  >
                    <Icon className="w-7 h-7" />
                  </button>
                );
              })}
            </nav>
          </div>
        )}
      </aside>

      {/* Contenido principal */}
      <div className="flex flex-col flex-1 h-screen overflow-hidden">

        {/* Header */}
        <header className="h-16 md:h-20 bg-white px-4 md:px-8 flex justify-between items-center shadow-sm">
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
              onClick={() => setIsOpen(true)}
            >
              <Menu className="w-6 h-6 text-gray-700" />
            </button>
            <h1 className="hidden sm:block font-bold text-sm md:text-base">
              <span className="text-[#1e3a6e] uppercase">
                {fraccionamiento?.nombre || "Mi fraccionamiento"}
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <div
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-3 bg-gray-50 hover:bg-gray-100 p-1.5 pr-4 rounded-full cursor-pointer"
              >
                <div className="w-10 h-10 text-sm flex items-center justify-center rounded-full bg-[#1e3a6e] text-white font-bold">
                  {getInicialNombre(user?.nombre)}
                </div>
                <span className="hidden sm:inline font-bold text-gray-700 text-sm">
                  {user?.nombre} {user?.apellido_paterno}
                </span>
              </div>

              {isProfileOpen && (
                <div className="absolute top-full right-0 mt-3 w-64 bg-white rounded-2xl shadow-2xl z-50">
                  <div className="p-6 text-center bg-gray-50 rounded-t-2xl">
                    <div className="w-16 h-16 text-2xl flex items-center justify-center rounded-full bg-[#1e3a6e] text-white font-bold mx-auto mb-3 border-4 border-white shadow-md">
                      {getInicialNombre(user?.nombre)}
                    </div>
                    <h3 className="font-bold text-gray-800">
                      {user?.nombre} {user?.apellido_paterno} {user?.apellido_materno}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">{user?.email}</p>
                    <span className="inline-block mt-2 text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-medium">
                      Residente
                    </span>
                  </div>
                  <div className="p-4">
                    <button
                      onClick={handleLogout}
                      className="w-full bg-red-500 hover:bg-red-600 text-white py-2 rounded-full font-semibold transition-all"
                    >
                      Cerrar sesión
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Vista actual */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-gray-100">
          <div className="max-w-[1600px] mx-auto min-h-full">
            <Outlet />
          </div>
        </main>

        {/* Bottom nav solo móvil */}
        <nav className="lg:hidden bg-[#1e3a6e] flex justify-around items-center py-3 px-4 shadow-lg">
          {navItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <button
                key={idx}
                onClick={() => {
                  setSelectedMenu(item.menuKey);
                  setIsOpen(true);
                }}
                className={`flex flex-col items-center gap-1 transition-all ${
                  isActive(item.menuKey) ? "opacity-100" : "opacity-50"
                }`}
              >
                <Icon className={`w-5 h-5 text-white ${isActive(item.menuKey) ? "scale-110" : ""}`} />
                <span className="text-white text-xs">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default ResidenteLayout;