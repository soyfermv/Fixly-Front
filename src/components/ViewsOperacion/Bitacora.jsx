import React, { useState } from 'react';
import { BITACORA_DATA } from '../../data/mockData';
import { Download } from 'lucide-react';

const Bitacora = () => {
  const [logs] = useState(BITACORA_DATA);

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen font-sans">

      {/* Header Responsivo */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-gray-800 tracking-tight uppercase">
          BITÁCORA
        </h2>

        <button className="flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-8 py-3 rounded-full font-semibold transition-all shadow-lg w-full md:w-auto">
          <span className="whitespace-nowrap">Descargar</span> <Download size={18} />
        </button>
      </div>

      {/* Card Principal */}
      <div className="bg-white rounded-[2rem] p-8 md:p-10 shadow-xl border border-gray-100">

        <div className="overflow-x-auto scrollbar-hide">
          {/* Añadimos min-w-[750px] para que los nombres y acciones tengan espacio suficiente */}
          <table className="w-full border-separate border-spacing-y-4 text-center min-w-[750px]">

            <thead>
              <tr className="text-gray-500 text-sm">
                {/* Espaciado px-6 y prohibición de salto de línea en encabezados */}
                <th className="py-3 px-6 bg-gray-50 rounded-l-xl font-semibold text-left pl-6 whitespace-nowrap">
                  Nombre
                </th>
                <th className="py-3 px-6 bg-gray-50 font-semibold whitespace-nowrap">
                  Acción
                </th>
                <th className="py-3 px-6 bg-gray-50 rounded-r-xl font-semibold whitespace-nowrap">
                  Fecha
                </th>
              </tr>
            </thead>

            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="bg-gray-50 group">
                  
                  {/* Celdas con px-6 y whitespace-nowrap para mantener la simetría */}
                  <td className="py-5 px-6 font-semibold text-gray-700 text-left pl-6 rounded-l-2xl whitespace-nowrap">
                    {log.nombre}
                  </td>

                  <td className="py-5 px-6 font-medium text-gray-600 whitespace-nowrap">
                    {log.accion}
                  </td>

                  <td className="py-5 px-6 rounded-r-2xl whitespace-nowrap">
                    <span className="bg-purple-100 text-gray-700 px-6 py-2 rounded-full font-medium whitespace-nowrap inline-block">
                      {log.fecha}
                    </span>
                  </td>

                </tr>
              ))}
            </tbody>

          </table>
        </div>

        {/* Paginación Responsiva */}
        <div className="flex flex-wrap justify-center items-center mt-10 gap-3 font-semibold text-gray-500">
          <button className="w-10 h-10 flex items-center justify-center bg-green-500 text-white rounded-xl shadow-md">
            1
          </button>
          <button className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors">
            2
          </button>
          <button className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors">
            3
          </button>
          <span className="px-2">...</span>
          <button className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors">
            68
          </button>
        </div>

      </div>
    </div>
  );
};

export default Bitacora;