import React, { useState, useEffect } from "react";
import { Download, Search, Loader2 } from "lucide-react";

import Pagination from "../Paginacion";
import { getBitacoras } from "../../services/authServiceTemp";
import { generarPDFBitacora } from "../../Utils/generarPDF";

const Bitacora = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [logsPerPage, setLogsPerPage] = useState(
    () => Number(localStorage.getItem("bitacora_perPage")) || 5
  );

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await getBitacoras();
      setLogs(res.data);
    } catch (error) {
      console.error("Error al cargar la bitácora:", error);
    } finally {
      setLoading(false);
    }
  };

  // ── PAGINACIÓN ─────────────────────────────────────────────
  const indexOfLast = currentPage * logsPerPage;
  const indexOfFirst = indexOfLast - logsPerPage;
  const currentLogs = logs.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(logs.length / logsPerPage);

  const handlePageSizeChange = (newSize) => {
    setLogsPerPage(newSize);
    setCurrentPage(1);
    localStorage.setItem("bitacora_perPage", newSize);
  };

  // ── PDF ───────────────────────────────────────────────────
  const handleDownloadPDF = () => {
    generarPDFBitacora(logs, currentLogs);
  };

  // ── UI ────────────────────────────────────────────────────
  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen font-sans">
      <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100 relative">

        {/* Loading */}
        {loading && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] z-20 flex items-center justify-center rounded-[2rem]">
            <Loader2 className="animate-spin text-[#1632A6]" size={40} />
          </div>
        )}

        {/* Filtros */}
        <div className="flex flex-col md:flex-row items-center gap-4 mb-6 md:mb-10">
          <select className="bg-gray-100 text-gray-600 py-2 md:py-3 px-4 md:px-6 rounded-2xl outline-none w-full md:w-40 font-medium cursor-pointer text-sm">
            <option>Todos</option>
            <option>Registro</option>
            <option>Edicion</option>
            <option>Eliminacion</option>
          </select>

          <div className="relative flex-grow w-full md:w-auto">
            <input
              type="text"
              className="w-full bg-gray-100 py-2 md:py-3 pl-10 pr-4 md:pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400 text-sm"
              placeholder="Buscar por nombre o descripción..."
            />
            <Search
              className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
          </div>

          <button className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-colors text-sm w-full md:w-auto">
            Filtrar
          </button>

          <button
            onClick={handleDownloadPDF}
            className="flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-8 py-3 rounded-full font-semibold transition-all shadow-lg text-sm w-full md:w-auto"
          >
            <span className="whitespace-nowrap">Descargar</span>
            <Download size={18} />
          </button>
        </div>

        {/* Tabla */}
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full border-separate border-spacing-y-4 text-center min-w-[600px]">
            <thead>
              <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
                <th className="py-3 px-6 bg-gray-50 rounded-l-xl">Nombre</th>
                <th className="py-3 px-6 bg-gray-50">Descripción</th>
                <th className="py-3 px-6 bg-gray-50 rounded-r-xl">
                  Fecha y Hora
                </th>
              </tr>
            </thead>

            <tbody>
              {currentLogs.map((log) => (
                <tr key={log.id} className="bg-gray-50">
                  <td className="py-5 px-6 font-semibold text-gray-700 rounded-l-2xl">
                    {log.nombre_usuario}
                  </td>

                  <td className="py-5 px-6 font-medium text-gray-600 text-left">
                    {log.descripcion}
                  </td>

                  <td className="py-5 px-6 rounded-r-2xl whitespace-nowrap">
                    <span className="bg-purple-100 text-gray-700 px-6 py-2 rounded-full font-medium inline-block">
                      {new Date(log.fecha).toLocaleString("es-MX", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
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