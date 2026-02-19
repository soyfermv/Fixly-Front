import Logo from "../assets/logo/logo.png";
import IconAdmin from "../assets/Carpeta-icons/icon-admin.png";
import IconFinanzas from "../assets/Carpeta-icons/icon-finanzas.png";
import IconFraccionamientos from "../assets/Carpeta-icons/icon-fraccionamiento.png";
import IconOperacion from "../assets/Carpeta-icons/icon-operacion.png";
import IconReportes from "../assets/Carpeta-icons/icon-reportes.png";
import IconPerfil from "../assets/Carpeta-icons/perfil_imagen.png";
//Icon de notificacion
import { Bell } from "lucide-react";


const DashboardLayout = ({ children, titulo }) => {
  return (
    <div className="flex min-h-screen bg-gray-100">

      {/* SIDEBAR */}
      <div className="w-20 bg-[#403E3D] text-white flex flex-col items-center py-6">


        {/* Logo */}
        <div className="mb-10">
          <img src={Logo} alt="Fixly Logo" className="w-20" />
        </div>

        {/* Icons */}
        <div className="flex flex-col gap-10 items-center">
          <img src={IconAdmin} alt="Administración" className="w-9 cursor-pointer hover:scale-110 transition" />
          <img src={IconFraccionamientos} alt="Fraccionamientos" className="w-11 cursor-pointer hover:scale-110 transition" />
          <img src={IconOperacion} alt="Operación" className="w-9 cursor-pointer hover:scale-110 transition" />
          <img src={IconReportes} alt="Reportes" className="w-9 cursor-pointer hover:scale-110 transition" />
          <img src={IconFinanzas} alt="Finanzas" className="w-9 cursor-pointer hover:scale-110 transition" />
        </div>
      </div>

      {/* CONTENIDO */}
      <div className="flex flex-col flex-1">

        {/* TOPBAR */}
        <div className="h-16 bg-white px-6 flex justify-between items-center shadow-sm">

          {/* Breadcrumb */}
          <div className="font-semibold text-gray-700">
            Dashboard / {titulo}
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-4">

            {/* Search */}
            <div className="flex items-center bg-gray-100 rounded-lg px-3 py-1 w-56">
              <svg
                className="w-4 h-4 text-gray-500 mr-2"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M16 10a6 6 0 11-12 0 6 6 0 0112 0z" />
              </svg>
              <input
                type="text"
                placeholder="Buscar..."
                className="bg-transparent outline-none text-sm w-full"
              />
            </div>

            {/* Notification */}
            <button className="p-2 rounded-full hover:bg-gray-100 transition">
              <Bell className="w-6 h-6 text-gray-500 hover:text-gray-700" />
            </button>

            {/* Avatar */}
            <img
              src={IconPerfil}
              alt="avatar"
              className="w-9 h-9 rounded-full"
            />
          </div>
        </div>

        {/* ÁREA PRINCIPAL */}
        <div className="flex-1 p-6">
          <div className="bg-gray-200 rounded-3xl shadow-sm w-full min-h-full">
            <div className="p-6 h-full">
              {children}
            </div>
          </div>
        </div>

      </div>
    </div >
  );
};
export default DashboardLayout;
