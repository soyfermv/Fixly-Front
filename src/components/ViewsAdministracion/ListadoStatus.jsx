import React, { useState, useEffect } from "react";
import { Search, Loader2 } from "lucide-react";
import Pagination from "../Paginacion";
import { getEstatusLote } from "../../services/authServiceTemp";

const ListadoStatus = () => {
  const [statusList, setStatusList] = useState([]);
  const [loadingTable, setLoadingTable] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusPerPage, setStatusPerPage] = useState(
    () => Number(localStorage.getItem("status_perPage")) || 5
  );

  useEffect(() => {
    fetchEstatus();
  }, []);

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const fetchEstatus = async () => {
    setLoadingTable(true);
    try {
      const res = await getEstatusLote();
      setStatusList(res.data);
    } catch (error) {
      console.error("Error al cargar estatus:", error);
    } finally {
      setLoadingTable(false);
    }
  };

  const indexOfLast = currentPage * statusPerPage;
  const indexOfFirst = indexOfLast - statusPerPage;
  const currentStatus = statusList.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(statusList.length / statusPerPage);

  const handlePageSizeChange = (newSize) => {
    setStatusPerPage(newSize);
    setCurrentPage(1);
    localStorage.setItem("status_perPage", newSize);
  };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen">
      <div className="bg-white rounded-[2rem] p-8 md:p-10 shadow-xl border border-gray-100">

        <div className="flex flex-col md:flex-row items-center gap-4 mb-10">
          <select className="bg-gray-100 text-gray-600 py-3 px-6 rounded-2xl outline-none w-full md:w-48 font-medium cursor-pointer">
            <option>Todos</option>
          </select>
          <div className="relative flex-grow w-full md:w-auto">
            <input
              type="text"
              className="w-full bg-gray-100 py-3 pl-12 pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400"
              placeholder="Buscar status por nombre..."
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          </div>
          <button className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-10 py-3 rounded-full font-semibold transition-colors w-full md:w-auto">
            Filtrar
          </button>
        </div>

        <div className="relative overflow-x-auto scrollbar-hide">
          {loadingTable && (
            <div className="absolute inset-0 bg-white/70 backdrop-blur-sm z-10 flex items-center justify-center rounded-2xl">
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-[#1632A6]" />
                <span className="text-sm font-medium text-gray-500">Cargando...</span>
              </div>
            </div>
          )}

          <table className="w-full border-separate border-spacing-y-4 text-center min-w-[400px]">
            <thead>
              <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
                <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody>
              {currentStatus.map((item) => (
                <tr key={item.id} className="bg-gray-50">
                  <td className="py-5 px-6 whitespace-nowrap rounded-2xl">
                    <span className="px-6 py-2 rounded-full font-medium text-sm bg-gray-100 text-gray-600 inline-block">
                      {item.nombre}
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
          totalRecords={statusList.length}
          pageSize={statusPerPage}
          onPageChange={setCurrentPage}
          onPageSizeChange={handlePageSizeChange}
        />
      </div>
    </div>
  );
};

export default ListadoStatus;