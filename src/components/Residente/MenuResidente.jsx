import Logo from "../../assets/logo/logo.png";
// Renombramos Home a HomeIcon para evitar conflicto con tu página Home
import { X, ChevronDown, ClipboardList, CreditCard, User, Home as HomeIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Home from "../../pages/Home/Home";

export default function MenuResidente({ onClose, defaultActive }) {
  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = useState(defaultActive);

  useEffect(() => {
    setActiveMenu(defaultActive);
  }, [defaultActive]);

  const toggleMenu = (menu) => {
    setActiveMenu((prev) => (prev === menu ? null : menu));
  };

  const menuItemClass = (menu) =>
    `w-full flex items-center justify-between px-5 py-3 rounded-full cursor-pointer transition-all duration-300 ${
      activeMenu === menu ? "bg-[#163d6e]" : "hover:bg-[#1e4d87]"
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
      <div className="w-72 bg-[#1e3a6e] text-white p-6 overflow-y-auto flex flex-col">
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
              navigate("/residente/home");
              onClose();
            }}
            className="w-20 mb-4 cursor-pointer"
          />
          <div className="w-full h-[2px] bg-gray-400 rounded" />
        </div>

        {/* Menú items */}
        <div className="mt-10 space-y-6 flex-1">
          
          {/* NUEVO ITEM: Inicio (con formato normal) */}
          <MenuItem
            title="Inicio"
            icon={HomeIcon}
            menuKey="inicio"
            activeMenu={activeMenu}
            toggleMenu={toggleMenu}
            items={[
              { label: "Ir al inicio", path: "/residente/home" },
            ]}
            onNavigate={handleNavigation}
            menuItemClass={menuItemClass}
          />

          <MenuItem
            title="Mis reportes"
            icon={ClipboardList}
            menuKey="reportes"
            activeMenu={activeMenu}
            toggleMenu={toggleMenu}
            items={[
              { label: "Ver mis reportes", path: "/residente/reportes" },
            ]}
            onNavigate={handleNavigation}
            menuItemClass={menuItemClass}
          />

          <MenuItem
            title="Mis pagos"
            icon={CreditCard}
            menuKey="pagos"
            activeMenu={activeMenu}
            toggleMenu={toggleMenu}
            items={[
              { label: "Ver mis pagos", path: "/residente/pagos" },
            ]}
            onNavigate={handleNavigation}
            menuItemClass={menuItemClass}
          />

          <MenuItem
            title="Mi perfil"
            icon={User}
            menuKey="perfil"
            activeMenu={activeMenu}
            toggleMenu={toggleMenu}
            items={[
              { label: "Ver mi perfil", path: "/residente/perfil" },
            ]}
            onNavigate={handleNavigation}
            menuItemClass={menuItemClass}
          />
        </div>

        {/* Footer */}
        <div className="mt-8 pt-4 border-t border-white/20">
          <p className="text-xs text-white/40 text-center">Vista de residente</p>
          <p className="text-xs text-white/30 text-center mt-1">Fixly © 2026</p>
        </div>
      </div>
    </div>
  );
}

/* COMPONENTE MENU ITEM */
function MenuItem({
  title,
  icon: Icon,
  menuKey,
  activeMenu,
  toggleMenu,
  items,
  onNavigate,
  menuItemClass,
}) {
  return (
    <div className="relative">
      <div
        onClick={() => toggleMenu(menuKey)}
        className={menuItemClass(menuKey)}
      >
        <div className="flex items-center gap-2 -ml-2">
          <Icon className="w-6 h-6 shrink-0" />
          <span className="text-lg truncate">{title}</span>
        </div>

        {activeMenu === menuKey && (
          <div className="ml-4 w-6 h-6 bg-white rounded-full flex items-center justify-center">
            <ChevronDown size={16} className="text-gray-800 rotate-180 transition" />
          </div>
        )}
      </div>

      {activeMenu === menuKey && (
        <div className="mt-4 bg-[#163d6e] border-2 border-blue-900 rounded-3xl p-6 relative transition-all duration-300">
          <div className="absolute left-8 top-6 bottom-6 flex flex-col items-center">
            <div className="w-[2px] flex-1 bg-gray-400" />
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