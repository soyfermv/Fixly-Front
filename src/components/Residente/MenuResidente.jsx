import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, X, ChevronDown, ClipboardList, CreditCard, User, Home as HomeIcon } from "lucide-react";
import Logo from "../../assets/logo/logo.png";

export default function MenuResidente({ onClose, defaultActive }) {
  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = useState(defaultActive);

  useEffect(() => {
    setActiveMenu(defaultActive);
  }, [defaultActive]);

  // Función maestra de navegación
  const handleNavigation = (path, menuKey) => {
    setActiveMenu(menuKey);
    if (path) {
      navigate(path);
      onClose(); // Cierra el menú al navegar
    }
  };

  const toggleSubMenu = (menuKey) => {
    setActiveMenu((prev) => (prev === menuKey ? null : menuKey));
  };

  return (
    <div className="fixed inset-0 z-[100] flex">
      {/* Overlay: Fondo oscuro traslúcido */}
      <div 
        className="flex-1 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300" 
        onClick={onClose} 
      />

      {/* Sidebar Container */}
      <div className="w-72 bg-[#1e3a6e] text-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        
        {/* Header del Sidebar */}
        <div className="p-6 flex flex-col">
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="w-9 h-9 bg-white/10 flex items-center justify-center rounded-xl hover:bg-white/20 transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          <div className="flex flex-col items-center mt-4">
            <img
              src={Logo}
              alt="Logo Fixly"
              className="w-20 mb-4 cursor-pointer hover:scale-105 transition-transform"
              onClick={() => handleNavigation("/residente/home", "inicio")}
            />
            <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          </div>
        </div>

        {/* Menú de Navegación */}
        <nav className="flex-1 px-4 space-y-3 mt-4 overflow-y-auto">
          
          <MenuItem
            title="Inicio"
            icon={HomeIcon}
            isActive={activeMenu === "inicio"}
            onClick={() => handleNavigation("/residente/home", "inicio")}
          />

          <MenuItem
            title="Mis reportes"
            icon={ClipboardList}
            isActive={activeMenu === "reportes"}
            onClick={() => toggleSubMenu("reportes")}
            isOpen={activeMenu === "reportes"}
            items={[
              { label: "Ver mis reportes", path: "/residente/reportes" },
              { label: "Crear reporte", path: "/residente/home" }, // Ejemplo de subitem
            ]}
            onNavigate={handleNavigation}
          />

          <MenuItem
            title="Mis avisos"
            icon={Bell}
            isActive={activeMenu === "avisos"}
            onClick={() => handleNavigation("/residente/avisos", "avisos")}
          />

          <MenuItem
            title="Mis pagos"
            icon={CreditCard}
            isActive={activeMenu === "pagos"}
            onClick={() => toggleSubMenu("pagos")}
            isOpen={activeMenu === "pagos"}
            items={[
              { label: "Historial de pagos", path: "/residente/pagos" }
            ]}
            onNavigate={handleNavigation}
          />

          <MenuItem
            title="Mi perfil"
            icon={User}
            isActive={activeMenu === "perfil"}
            onClick={() => handleNavigation("/residente/perfil", "perfil")}
          />

        </nav>

        {/* Footer del Sidebar */}
        <div className="p-8 border-t border-white/10 bg-slate-900/20">
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
              Portal Residente
            </span>
            <span className="text-[10px] text-white/20 mt-1">Fixly v2.0.26</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Componente interno para los items del menú
 */
function MenuItem({ title, icon, isActive, onClick, isOpen, items = [], onNavigate }) {
  const Icon = icon;
  const hasSubmenu = items.length > 0;

  return (
    <div className="w-full">
      <button
        onClick={onClick}
        className={`
          w-full flex items-center justify-between px-5 py-3.5 rounded-2xl transition-all duration-300
          ${isActive ? "bg-[#163d6e] shadow-lg shadow-blue-900/20" : "hover:bg-white/5 text-white/70 hover:text-white"}
        `}
      >
        <div className="flex items-center gap-3">
          <Icon className={`w-5 h-5 ${isActive ? "text-blue-400" : "opacity-70"}`} />
          <span className={`text-base font-semibold ${isActive ? "text-white" : ""}`}>
            {title}
          </span>
        </div>

        {hasSubmenu && (
          <ChevronDown 
            size={18} 
            className={`transition-transform duration-300 ${isOpen ? "rotate-180 text-blue-400" : "opacity-40"}`} 
          />
        )}
      </button>

      {/* Renderizado de subitems si existen y el menú está abierto */}
      {hasSubmenu && isOpen && (
        <div className="mt-2 ml-7 pl-6 border-l-2 border-white/10 space-y-3 animate-in slide-in-from-top-2 duration-300">
          {items.map((item, index) => (
            <button
              key={index}
              onClick={() => onNavigate(item.path, title.toLowerCase())}
              className="w-full text-left text-sm text-white/50 hover:text-blue-400 transition-colors py-1 block"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}