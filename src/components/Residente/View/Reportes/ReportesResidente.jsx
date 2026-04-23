import React, { useState, useEffect } from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
import { Plus, Search, ChevronRight, AlertCircle, Loader2 } from "lucide-react";
import NuevoReporteModal from "./NuevoReporteModal";
import api from "../../../../services/Api";

const ReportesResidente = () => {
  const { user, fraccionamiento, lote } = useOutletContext();
  const navigate = useNavigate();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [reportes, setReportes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchReportes = async () => {
    const loteId = lote?.id_lote || lote?.id;
    if (!loteId) return;

    setLoading(true);
    try {
      // Obtenemos todos los reportes y filtramos por el lote del residente
      const response = await api.get(`/reportes`); 
      const dataBruta = Array.isArray(response.data) ? response.data : (response.data.data || []);

      const misReportes = dataBruta.filter(r => 
        Number(r.id_lote) === Number(loteId)
      );

      // Ordenamos por fecha (más recientes primero)
      setReportes(misReportes.sort((a, b) => b.id - a.id));
    } catch (error) {
      console.error("Error al obtener reportes:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportes();
  }, [lote]);

  // Sincronización de colores con el panel administrativo
  const getStatusStyles = (estatus) => {
    const s = estatus?.toLowerCase().replace(/\s+/g, '_');
    switch (s) {
      case "abierto":     return "text-blue-600 border-blue-600 bg-blue-50";
      case "en_proceso":  return "text-orange-500 border-orange-500 bg-orange-50";
      case "resuelto":    return "text-green-600 border-green-600 bg-green-50";
      case "cerrado":     return "text-gray-500 border-gray-500 bg-gray-50";
      case "cancelado":   return "text-red-600 border-red-600 bg-red-50";
      default:            return "text-gray-400 border-gray-400 bg-gray-50";
    }
  };

  const reportesFiltrados = reportes.filter(r => 
    r.titulo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.id?.toString().includes(searchTerm)
  );

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-500">
      <div className="bg-white rounded-[2.5rem] p-8 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">
              {fraccionamiento?.nombre || "Cargando..."}
            </p>
            <h2 className="text-2xl font-bold text-gray-800">Mis reportes</h2>
          </div>
          
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-[#1e3a6e] text-white p-4 rounded-full shadow-lg hover:scale-110 active:scale-95 transition-all"
          >
            <Plus size={24} />
          </button>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-4 top-3.5 text-gray-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Buscar reporte..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 bg-gray-50 rounded-2xl border-none outline-none text-sm"
          />
        </div>

        <div className="space-y-4 min-h-[200px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-10 text-gray-400">
              <Loader2 className="animate-spin mb-2" />
              <p className="text-sm italic">Sincronizando con administración...</p>
            </div>
          ) : reportesFiltrados.length > 0 ? (
            reportesFiltrados.map((reporte) => (
              <div 
                key={reporte.id} 
                onClick={() => navigate(`${reporte.id}`)} // Navega al seguimiento del reporte
                className="flex items-center justify-between p-5 border border-gray-100 rounded-2xl hover:bg-gray-50 transition-colors cursor-pointer group"
              >
                <div className="flex flex-col gap-1">
                  <span className="font-semibold text-gray-700 group-hover:text-[#1e3a6e] transition-colors uppercase text-sm">
                    {reporte.titulo}
                  </span>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">
                    Ticket #{reporte.id.toString().padStart(3, '0')} • {reporte.created_at?.split('T')[0] || 'Reciente'}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`px-4 py-1.5 rounded-full border text-[10px] font-black uppercase tracking-widest ${getStatusStyles(reporte.estatus)}`}>
                    {reporte.estatus?.replace('_', ' ') || "abierto"}
                  </span>
                  <ChevronRight size={18} className="text-gray-300 group-hover:text-[#1e3a6e] transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-10">
              <p className="text-gray-400 text-sm italic">No se encontraron reportes en este lote.</p>
              <p className="text-[10px] text-gray-300 mt-1 uppercase tracking-widest">
                ID Lote: {lote?.id_lote || lote?.id || 'N/A'}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="px-6 py-4 bg-blue-50/50 rounded-3xl border border-blue-100 flex items-start gap-3">
        <div className="bg-blue-500 p-1.5 rounded-full mt-0.5">
            <AlertCircle size={14} className="text-white" /> 
        </div>
        <p className="text-xs text-blue-800 leading-relaxed">
          Los reportes son revisados por la administración en un lapso de 24 a 48 horas hábiles. Haz clic en un reporte para ver sus actualizaciones.
        </p>
      </div>

      <NuevoReporteModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        user={user}
        lote={lote}
        onSubmit={fetchReportes} 
      />
    </div>
  );
};

export default ReportesResidente;