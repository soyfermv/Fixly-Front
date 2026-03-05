import React, { useState } from 'react';
import { BITACORA_DATA } from '../../data/mockData';
import { Download } from 'lucide-react';
import Pagination from '../Paginacion';

const Bitacora = () => {
  const [logs] = useState(BITACORA_DATA);
  const [currentPage, setCurrentPage] = useState(1);
  const [logsPerPage, setLogsPerPage] = useState(() => Number(localStorage.getItem('bitacora_perPage')) || 5);

  const indexOfLast = currentPage * logsPerPage;
  const indexOfFirst = indexOfLast - logsPerPage;
  const currentLogs = logs.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(logs.length / logsPerPage);

  const handlePageSizeChange = (newSize) => { setLogsPerPage(newSize); setCurrentPage(1); localStorage.setItem('bitacora_perPage', newSize); };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen font-sans">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-gray-800 tracking-tight uppercase">BITÁCORA</h2>
        <button className="flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-8 py-3 rounded-full font-semibold transition-all shadow-lg w-full md:w-auto">
          <span className="whitespace-nowrap">Descargar</span> <Download size={18} />
        </button>
      </div>
      <div className="bg-white rounded-[2rem] p-8 md:p-10 shadow-xl border border-gray-100">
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
                  <td className="py-5 px-6 font-semibold text-gray-700 text-center rounded-l-2xl whitespace-nowrap">{log.nombre}</td>
                  <td className="py-5 px-6 font-medium text-gray-600 text-center whitespace-nowrap">{log.accion}</td>
                  <td className="py-5 px-6 text-center rounded-r-2xl whitespace-nowrap">
                    <span className="bg-purple-100 text-gray-700 px-6 py-2 rounded-full font-medium whitespace-nowrap inline-block">{log.fecha}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination currentPage={currentPage} totalPages={totalPages} totalRecords={logs.length} pageSize={logsPerPage} onPageChange={setCurrentPage} onPageSizeChange={handlePageSizeChange} />
      </div>
    </div>
  );
};

export default Bitacora;