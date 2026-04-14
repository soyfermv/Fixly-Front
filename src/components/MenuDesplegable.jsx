import Logo from "../assets/logo/logo.png";
import IconAdmin from "../assets/Carpeta-icons/icon-admin.png";
import IconFinanzas from "../assets/Carpeta-icons/icon-finanzas.png";
import IconFraccionamientos from "../assets/Carpeta-icons/icon-fraccionamiento.png";
import IconOperacion from "../assets/Carpeta-icons/icon-operacion.png";
import IconReportes from "../assets/Carpeta-icons/icon-reportes.png";
import { X, ChevronDown } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function MenuDesplegable({ onClose, defaultActive }) {
  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = useState(defaultActive);

  useEffect(() => {
    setActiveMenu(defaultActive);
  }, [defaultActive]);

  const toggleMenu = (menu) => {
    setActiveMenu((prev) => (prev === menu ? null : menu));
  };

  const menuItemClass = (menu) =>
    `w-full flex items-center justify-between px-5 py-3 rounded-full cursor-pointer transition-all duration-300 ${activeMenu === menu
      ? "bg-[#7A4F2C]"
      : "hover:bg-[#4a4746]"
    }`;

  const handleNavigation = (path) => {
    if (path) {
      navigate(path);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex">

      {/* Overlay */}
      <div className="flex-1 bg-black/40" onClick={onClose} />

      {/* Sidebar */}
      <div className="w-72 bg-[#403E3D] text-white p-6 overflow-y-auto flex flex-col">

        {/* Botón cerrar */}
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="w-8 h-8 bg-white flex items-center justify-center rounded-md hover:bg-gray-200 transition"
          >
            <X className="w-4 h-4 text-gray-800" />
          </button>
        </div>

        {/* Logo */}
        <div className="flex flex-col items-center mt-4">
          <img
            src={Logo}
            alt="Logo"
            onClick={() => {
              navigate("/home");
              onClose();
            }}
            className="w-20 mb-4 cursor-pointer"
          />
          <div className="w-65 h-[2px] bg-gray-400 rounded"></div>
        </div>

        {/* Menú items */}
        <div className="mt-10 space-y-6 flex-1">

          <MenuItem
            title="Administración"
            icon={IconAdmin}
            menuKey="admin"
            activeMenu={activeMenu}
            toggleMenu={toggleMenu}
            items={[
              { label: "Usuarios", path: "/usuarios" },
              { label: "Roles", path: "/roles" },
              { label: "Permisos", path: "/permisos" },
              { label: "Status", path: "/status" },
              { label: "Acciones", path: "/acciones" },
            ]}
            onNavigate={handleNavigation}
            menuItemClass={menuItemClass}
          />

          <MenuItem
            title="Fraccionamiento"
            icon={IconFraccionamientos}
            menuKey="fracc"
            activeMenu={activeMenu}
            toggleMenu={toggleMenu}
            items={[
              { label: "Datos del fraccionamiento", path: "/fraccionamiento" },
              { label: "Residentes", path: "/residentes" },
              { label: "Lotes", path: "/lotes" },
            ]}
            onNavigate={handleNavigation}
            menuItemClass={menuItemClass}
          />

          <MenuItem
            title="Operación"
            icon={IconOperacion}
            menuKey="operacion"
            activeMenu={activeMenu}
            toggleMenu={toggleMenu}
            items={[
              { label: "Bitácora", path: "/bitacora" },
              { label: "Avisos", path: "/avisos" },
            ]}
            onNavigate={handleNavigation}
            menuItemClass={menuItemClass}
          />

          <MenuItem
            title="Reportes"
            icon={IconReportes}
            menuKey="reportes"
            activeMenu={activeMenu}
            toggleMenu={toggleMenu}
            items={[
              { label: "Informes", path: "/reportes" },
            ]}
            onNavigate={handleNavigation}
            menuItemClass={menuItemClass}
          />

          <MenuItem
            title="Finanzas"
            icon={IconFinanzas}
            menuKey="finanzas"
            activeMenu={activeMenu}
            toggleMenu={toggleMenu}
            items={[
              { label: "Pagos", path: "/pagos" },
              { label: "Concepto Pagos", path: "/concepto/pagos" },
              { label: "Cargo Pagos", path: "/cargo/pago" },
            ]}
            onNavigate={handleNavigation}
            menuItemClass={menuItemClass}
          />

        </div>

        {/* Footer */}
        <div className="mt-10 pt-10 border-t border-gray-500">
          <p className="text-xs text-gray-400 text-center">Vista de administrador</p>
          <p className="text-xs text-gray-500 text-center mt-1">Fixly © 2026</p>
        </div>

      </div>
    </div>
  );
}

/* COMPONENTE MENU ITEM */
function MenuItem({
  title,
  icon,
  menuKey,
  activeMenu,
  toggleMenu,
  items,
  onNavigate,
  menuItemClass
}) {
  return (
    <div className="relative">

      <div
        onClick={() => toggleMenu(menuKey)}
        className={menuItemClass(menuKey)}
      >
        <div className="flex items-center gap-2 -ml-2">
          <img src={icon} className="w-6 shrink-0" alt={title} />
          <span className="text-lg truncate">{title}</span>
        </div>

        {activeMenu === menuKey && (
          <div className="ml-4 w-6 h-6 bg-white rounded-full flex items-center justify-center">
            <ChevronDown
              size={16}
              className="text-gray-800 rotate-180 transition"
            />
          </div>
        )}
      </div>

      {activeMenu === menuKey && (
        <div className="mt-4 bg-[#5a5857] border-2 border-gray-500 rounded-3xl p-6 relative transition-all duration-300">
          <div className="absolute left-8 top-6 bottom-6 flex flex-col items-center">
            <div className="w-[2px] flex-1 bg-gray-400"></div>
          </div>

          <div className="ml-12 space-y-4 text-base text-gray-200">
            {items.map((item, index) => (
              <div
                key={index}
                onClick={() => onNavigate(item.path)}
                className="cursor-pointer hover:text-white transition"
              >
                {item.label}
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}