import Logo from "../assets/logo/logo.png";
import IconAdmin from "../assets/Carpeta-icons/icon-admin.png";
import IconFinanzas from "../assets/Carpeta-icons/icon-finanzas.png";
import IconFraccionamientos from "../assets/Carpeta-icons/icon-fraccionamiento.png";
import IconOperacion from "../assets/Carpeta-icons/icon-operacion.png";
import IconReportes from "../assets/Carpeta-icons/icon-reportes.png";
import { X } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function MenuDesplegable({ onClose, defaultActive }) {

  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = useState(defaultActive);

  useEffect(() => {
    setActiveMenu(defaultActive);
  }, [defaultActive]);

  const toggleMenu = (menu) => {
    setActiveMenu(activeMenu === menu ? null : menu);
  };

  const menuItemClass = (menu) =>
    `flex items-center gap-4 px-4 py-2 rounded-full cursor-pointer transition ${
      activeMenu === menu
        ? "bg-[#7A4F2C]"
        : "hover:bg-[#4a4746]"
    }`;

  const submenuBox =
    "mt-4 ml-6 border border-gray-400 rounded-xl p-4 relative bg-[#4a4746]";

  const handleNavigation = (path) => {
    navigate(path);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex">

      {/* SIDEBAR */}
      <div className="w-60 sm:w-72 bg-[#403E3D] text-white p-6 relative overflow-y-auto">

        {/* Botón cerrar */}
        <div className="flex justify-end">
          <button onClick={onClose}>
            <X className="w-6 h-6 cursor-pointer hover:text-gray-300 transition" />
          </button>
        </div>

        {/* Logo */}
        <div className="flex flex-col items-center mt-4">
          <img src={Logo} alt="Logo" className="w-20 mb-4" />
          <div className="w-32 h-[2px] bg-gray-400 rounded"></div>
        </div>

        <div className="mt-10 space-y-6">

          {/* ADMINISTRACIÓN */}
          <div>
            <div
              className={menuItemClass("admin")}
              onClick={() => toggleMenu("admin")}
            >
              <img src={IconAdmin} className="w-6" />
              <span>Administración</span>
            </div>

            {activeMenu === "admin" && (
              <div className={submenuBox}>
                <SubMenu
                  items={[
                    { label: "Usuarios", path: "/usuarios" },
                    { label: "Roles", path: "/roles" },
                  ]}
                  onNavigate={handleNavigation}
                />
              </div>
            )}
          </div>

          {/* FRACCIONAMIENTOS */}
          <div>
            <div
              className={menuItemClass("fracc")}
              onClick={() => toggleMenu("fracc")}
            >
              <img src={IconFraccionamientos} className="w-6" />
              <span>Fraccionamientos</span>
            </div>

            {activeMenu === "fracc" && (
              <div className={submenuBox}>
                <SubMenu
                  items={[
                    { label: "Residentes", path: "" },
                    { label: "Lotes", path: "" }
                  ]}
                  onNavigate={handleNavigation}
                />
              </div>
            )}
          </div>

          {/* OPERACIÓN */}
          <div>
            <div
              className={menuItemClass("operacion")}
              onClick={() => toggleMenu("operacion")}
            >
              <img src={IconOperacion} className="w-6" />
              <span>Operación</span>
            </div>

            {activeMenu === "operacion" && (
              <div className={submenuBox}>
                <SubMenu
                  items={[
                    { label: "Bitácora", path: "/bitacora" },
                    { label: "Avisos", path: "/avisos" }
                  ]}
                  onNavigate={handleNavigation}
                />
              </div>
            )}
          </div>

          {/* REPORTES */}
          <div>
            <div
              className={menuItemClass("reportes")}
              onClick={() => toggleMenu("reportes")}
            >
              <img src={IconReportes} className="w-6" />
              <span>Reportes</span>
            </div>

            {activeMenu === "reportes" && (
              <div className={submenuBox}>
                <SubMenu
                  items={[
                    { label: "Informes", path: "" },
                    { label: "Seguimiento", path: "" }
                  ]}
                  onNavigate={handleNavigation}
                />
              </div>
            )}
          </div>

          {/* FINANZAS */}
          <div>
            <div
              className={menuItemClass("finanzas")}
              onClick={() => toggleMenu("finanzas")}
            >
              <img src={IconFinanzas} className="w-6" />
              <span>Finanzas</span>
            </div>

            {activeMenu === "finanzas" && (
              <div className={submenuBox}>
                <SubMenu
                  items={[
                    { label: "Pagos", path: "" },
                    { label: "Status", path: "" },
                    { label: "Acciones", path: "" }
                  ]}
                  onNavigate={handleNavigation}
                />
              </div>
            )}
          </div>

        </div>
      </div>

      {/* OVERLAY OSCURO 
      <div
        className="flex-1 bg-black/40"
        onClick={onClose}
      />
      */}

    </div>
  );
}

/* SUBMENU */
function SubMenu({ items, onNavigate }) {
  return (
    <div className="ml-6 space-y-3 text-gray-200">
      {items.map((item, index) => (
        <div
          key={index}
          onClick={() => onNavigate(item.path)}
          className="cursor-pointer hover:text-white"
        >
          {item.label}
        </div>
      ))}
    </div>
  );
}