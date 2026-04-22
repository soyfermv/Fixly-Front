import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Clock, MessageSquare, ShieldCheck } from "lucide-react";
import api from "../../../../services/Api";

const SeguimientoReporteResidente = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [reporte, setReporte] = useState(null);
  const [seguimientos, setSeguimientos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Ajusta estas rutas según tu API de Laravel
        const [resRepo, resSeg] = await Promise.all([
          api.get(`/reportes/${id}`),
          api.get(`/seguimiento-reporte?id_reporte=${id}`) // Ajusta el filtro según tu backend
        ]);
        
        setReporte(resRepo.data);
        // Filtrar seguimientos en el cliente si la API no lo hace
        const filtrados = Array.isArray(resSeg.data) 
          ? resSeg.data.filter(s => Number(s.id_reporte) === Number(id))
          : [];
        setSeguimientos(filtrados.reverse()); // Los más nuevos arriba
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const getStatusStyles = (estatus) => {
    const s = estatus?.toLowerCase().replace(/\s+/g, '_');
    switch (s) {
      case "en_proceso": return "bg-orange-100 text-orange-600";
      case "resuelto":   return "bg-green-100 text-green-600";
      case "abierto":    return "bg-blue-100 text-blue-600";
      default:           return "bg-gray-100 text-gray-600";
    }
  };

  if (loading) return <div className="p-10 text-center animate-pulse text-gray-400">Cargando historial...</div>;

  return (
    <div className="flex flex-col gap-6 animate-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors w-fit">
        <ArrowLeft size={20} />
        <span className="font-semibold text-sm">Volver a mis reportes</span>
      </button>

      {/* Card Principal */}
      <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-50">
        <div className="flex justify-between items-start mb-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-gray-800">{reporte?.titulo}</h2>
            <p className="text-sm text-gray-400 uppercase tracking-widest font-bold">Ticket #{id.padStart(3, '0')}</p>
          </div>
          <span className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-tighter ${getStatusStyles(reporte?.estatus)}`}>
            {reporte?.estatus?.replace('_', ' ')}
          </span>
        </div>
        <div className="p-4 bg-gray-50 rounded-2xl">
          <p className="text-gray-600 text-sm leading-relaxed">{reporte?.descripcion}</p>
        </div>
      </div>

      {/* Línea de Tiempo de Seguimientos */}
      <div className="space-y-6 relative before:absolute before:left-6 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100">
        <h3 className="text-lg font-bold text-gray-700 ml-2 mb-4">Actualizaciones de administración</h3>
        
        {seguimientos.length === 0 ? (
          <div className="ml-14 p-6 border-2 border-dashed border-gray-100 rounded-3xl text-center">
            <p className="text-gray-400 text-sm italic">Tu reporte ha sido recibido y está en espera de revisión.</p>
          </div>
        ) : (
          seguimientos.map((seg) => (
            <div key={seg.id} className="relative pl-14 group">
              {/* Círculo de la línea */}
              <div className="absolute left-4 top-1 w-4 h-4 rounded-full bg-white border-4 border-[#1e3a6e] z-10 group-hover:scale-125 transition-transform" />
              
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2 text-[#1e3a6e]">
                    <ShieldCheck size={16} />
                    <span className="text-xs font-bold uppercase tracking-wider">Administración</span>
                  </div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase">
                    {new Date(seg.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-gray-600 text-sm leading-relaxed">{seg.comentario}</p>
                <div className={`w-fit px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest ${getStatusStyles(seg.estatus)}`}>
                  Estado: {seg.estatus?.replace('_', ' ')}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default SeguimientoReporteResidente;