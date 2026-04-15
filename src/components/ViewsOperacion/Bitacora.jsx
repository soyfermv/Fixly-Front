import React, { useState, useEffect } from 'react';
import { BITACORA_DATA } from '../../data/mockData';
import { Download, Search, Loader2 } from 'lucide-react';
import Pagination from '../Paginacion';

const Bitacora = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const [logsPerPage, setLogsPerPage] = useState(() => Number(localStorage.getItem('bitacora_perPage')) || 5);

  useEffect(() => {
    // Simulación de carga
    setLoading(true);
    setTimeout(() => {
      setLogs(BITACORA_DATA);
      setLoading(false);
    }, 800);
  }, []);

  const indexOfLast = currentPage * logsPerPage;
  const indexOfFirst = indexOfLast - logsPerPage;
  const currentLogs = logs.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(logs.length / logsPerPage);

  const handlePageSizeChange = (newSize) => { 
    setLogsPerPage(newSize); 
    setCurrentPage(1); 
    localStorage.setItem('bitacora_perPage', newSize); 
  };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen font-sans">
      <div className="relative bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100">

        {/* 🔹 LOADING OVERLAY */}
        {loading && (
          <div className="absolute inset-0 bg-white/70 backdrop-blur-sm flex flex-col items-center justify-center z-50 rounded-[2rem]">
            <Loader2 className="animate-spin text-[#1632A6]" size={32} />
            <span className="text-gray-500 font-medium">Cargando...</span>
          </div>
        )}

        <div className="flex flex-col md:flex-row items-center gap-4 mb-6 md:mb-10">
          <select className="bg-gray-100 text-gray-600 py-2 md:py-3 px-4 md:px-6 rounded-2xl outline-none w-full md:w-40 font-medium cursor-pointer text-sm md:text-base">
            <option>Todos</option>
            <option>Pago</option>
            <option>Actualizacion</option>
          </select>
          
          <div className="relative flex-grow w-full md:w-auto">
            <input 
              type="text" 
              className="w-full bg-gray-100 py-2 md:py-3 pl-10 pr-4 md:pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400 text-sm md:text-base" 
              placeholder="Buscar por nombre o acción..." 
            />
            <Search className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          </div>

          <button className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-colors text-sm md:text-base w-full md:w-auto">
            Filtrar
          </button>

          <button className="flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-8 py-3 rounded-full font-semibold transition-all shadow-lg text-sm md:text-base w-full md:w-auto">
            <span className="whitespace-nowrap">Descargar</span> <Download size={18} />
          </button>
        </div>

        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full border-separate border-spacing-y-4 text-center min-w-[750px]">
            <thead>
              <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
                <th className="py-3 px-6 bg-gray-50 rounded-l-xl text-center whitespace-nowrap">Nombre</th>
                <th className="py-3 px-6 bg-gray-50 text-center whitespace-nowrap">Acción</th>
                <th className="py-3 px-6 bg-gray-50 rounded-r-xl text-center whitespace-nowrap">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {currentLogs.map((log) => (
                <tr key={log.id} className="bg-gray-50 group">
                  <td className="py-5 px-6 font-semibold text-gray-700 text-center rounded-l-2xl whitespace-nowrap">
                    {log.nombre}
                  </td>
                  <td className="py-5 px-6 font-medium text-gray-600 text-center whitespace-nowrap">
                    {log.accion}
                  </td>
                  <td className="py-5 px-6 text-center rounded-r-2xl whitespace-nowrap">
                    <span className="bg-purple-100 text-gray-700 px-6 py-2 rounded-full font-medium whitespace-nowrap inline-block">
                      {log.fecha}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination 
          currentPage={currentPage} 
          totalPages={totalPages} 
          totalRecords={logs.length} 
          pageSize={logsPerPage} 
          onPageChange={setCurrentPage} 
          onPageSizeChange={handlePageSizeChange} 
        />
      </div>
    </div>
  );
};

export default Bitacora;