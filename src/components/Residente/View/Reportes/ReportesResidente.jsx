import React, { useState } from "react";
import { Plus, Search, ChevronRight, AlertCircle } from "lucide-react";
import NuevoReporteModal from "./NuevoReporteModal"; // Asegúrate de que la ruta sea correcta

const ReportesResidente = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Datos mockeados (luego vendrán de tu API de Laravel)
  const [reportes] = useState([
    { id: 1, titulo: "Mantenimiento Bomba de agua", estatus: "Realizado", color: "text-green-600 border-green-600 bg-green-50" },
    { id: 2, titulo: "Falla de luminaria calle", estatus: "Realizado", color: "text-green-600 border-green-600 bg-green-50" },
    { id: 3, titulo: "Banqueta rota", estatus: "En proceso", color: "text-orange-500 border-orange-500 bg-orange-50" },
  ]);

  const handleNuevoReporte = (datos) => {
    console.log("Enviando reporte a Laravel:", datos);
    // Aquí harás el axios.post('/api/reportes', datos) después
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Tarjeta de encabezado (Blanca, redondeada como el mockup) */}
      <div className="bg-white rounded-[2.5rem] p-8 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Fracc. Palmeras</p>
            <h2 className="text-2xl font-bold text-gray-800">Mis reportes</h2>
          </div>
          
          {/* Botón para abrir el Modal */}
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-[#1e3a6e] text-white p-4 rounded-full shadow-lg hover:scale-110 active:scale-95 transition-all"
          >
            <Plus size={24} />
          </button>
        </div>

        {/* Buscador */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-3.5 text-gray-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Buscar reporte..." 
            className="w-full pl-12 pr-4 py-3.5 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-[#1e3a6e] outline-none text-sm transition-all"
          />
        </div>

        {/* Listado de Reportes */}
        <div className="space-y-4">
          {reportes.map((reporte) => (
            <div 
              key={reporte.id}
              className="flex items-center justify-between p-5 border border-gray-100 rounded-2xl hover:bg-gray-50 transition-colors cursor-pointer group"
            >
              <div className="flex flex-col gap-1">
                <span className="font-semibold text-gray-700 group-hover:text-[#1e3a6e] transition-colors">
                  {reporte.titulo}
                </span>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">Ticket #{reporte.id.toString().padStart(3, '0')}</span>
              </div>

              <div className="flex items-center gap-3">
                {/* Badge de Estatus */}
                <span className={`px-4 py-1.5 rounded-full border text-[10px] font-black uppercase tracking-widest ${reporte.color}`}>
                  {reporte.estatus}
                </span>
                <ChevronRight size={18} className="text-gray-300 group-hover:text-[#1e3a6e] transition-all" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mensaje de aviso PWA */}
      <div className="px-6 py-4 bg-blue-50 rounded-3xl border border-blue-100 flex items-start gap-3">
        <div className="bg-blue-500 p-1.5 rounded-full mt-0.5">
            <AlertCircle size={14} className="text-white" /> 
        </div>
        <p className="text-xs text-blue-800 leading-relaxed">
          Los reportes son revisados por la administración en un lapso de 24 a 48 horas hábiles.
        </p>
      </div>

      {/* Renderizado del Modal */}
      <NuevoReporteModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSubmit={handleNuevoReporte} 
      />
      
    </div>
  );
};

export default ReportesResidente;