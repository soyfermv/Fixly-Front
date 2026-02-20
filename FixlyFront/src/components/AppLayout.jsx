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

const DashboardLayout = () => {
  const location = useLocation();

  const getTitulo = () => {
    switch (location.pathname) {
      case "/usuarios":
        return "Usuarios";
      case "/roles":
        return "Roles";
      case "/bitacoras":
        return "Bitácoras";
      case "/avisos":
        return "Avisos";
      default:
        return "Inicio";
    }
  };

  const [isOpen, setIsOpen] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState(null);

  return (
    <div className="flex min-h-screen bg-gray-100 relative">

      {/* SIDEBAR DESKTOP */}
      <div className="hidden md:flex w-20 bg-[#403E3D] text-white flex-col items-center py-6 transition-all duration-300">

        <div className="w-full flex justify-end px-4 mb-6">
          <button onClick={() => setIsOpen(true)}>
            <Menu className="w-6 h-6 cursor-pointer" />
          </button>
        </div>

        <div className="mb-10">
          <img src={Logo} alt="Fixly Logo" className="w-16" />
        </div>

        <div className="flex flex-col gap-10 items-center">
          <img
            src={IconAdmin}
            className="w-8 cursor-pointer hover:scale-110 transition"
            onClick={() => {
              setSelectedMenu("admin");
              setIsOpen(true);
            }}
          />
          <img
            src={IconFraccionamientos}
            className="w-8 cursor-pointer hover:scale-110 transition"
            onClick={() => {
              setSelectedMenu("fracc");
              setIsOpen(true);
            }}
          />
          <img
            src={IconOperacion}
            className="w-8 cursor-pointer hover:scale-110 transition"
            onClick={() => {
              setSelectedMenu("operacion");
              setIsOpen(true);
            }}
          />
          <img
            src={IconReportes}
            className="w-8 cursor-pointer hover:scale-110 transition"
            onClick={() => {
              setSelectedMenu("reportes");
              setIsOpen(true);
            }}
          />
          <img
            src={IconFinanzas}
            className="w-8 cursor-pointer hover:scale-110 transition"
            onClick={() => {
              setSelectedMenu("finanzas");
              setIsOpen(true);
            }}
          />
        </div>
      </div>

      {/*  */}
      {isOpen && (
        <MenuDesplegable
          onClose={() => setIsOpen(false)}
          defaultActive={selectedMenu}
        />
      )}

      {/* CONTENIDO */}
      <div className="flex flex-col flex-1">

        {/* TOPBAR */}
        <div className="h-16 bg-white px-6 flex justify-between items-center shadow-sm">

          <div className="flex items-center gap-4">

            {/* Botón hamburguesa  */}
            <button
              onClick={() => setIsOpen(true)}
              className="md:hidden"
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="font-semibold text-gray-700">
              Dashboard / {getTitulo()}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center bg-gray-100 rounded-lg px-3 py-1 w-56">
              <input
                type="text"
                placeholder="Buscar..."
                className="bg-transparent outline-none text-sm w-full"
              />
            </div>

            <button className="p-2 rounded-full hover:bg-gray-100 transition">
              <Bell className="w-6 h-6 text-gray-500 hover:text-gray-700" />
            </button>

            <img
              src={IconPerfil}
              alt="avatar"
              className="w-9 h-9 rounded-full"
            />
          </div>
        </div>

        {/* ÁREA PRINCIPAL */}
        <div className="flex-1 p-4 md:p-6">
          <div className="bg-gray-200 rounded-2xl md:rounded-3xl shadow-sm w-full min-h-full">
            <div className="p-4 md:p-6 h-full">
              <Outlet />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;