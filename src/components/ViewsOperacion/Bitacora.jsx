import React, { useState } from 'react';
import { BITACORA_DATA } from '../../data/mockData';
import { Download } from 'lucide-react';

const Bitacora = () => {
  const [logs] = useState(BITACORA_DATA);

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen">

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h2 className="text-4xl font-bold text-gray-800 tracking-tight">
          Bitácora
        </h2>

        <button className="flex items-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-8 py-3 rounded-full font-semibold transition-all shadow-lg">
          Descargar <Download size={18} />
        </button>
      </div>

      {/* Card */}
      <div className="bg-white rounded-[2rem] p-8 md:p-10 shadow-xl border border-gray-100">

        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-y-4 text-center">

            <thead>
              <tr className="text-gray-500 text-sm">
                <th className="py-3 bg-gray-50 rounded-xl font-semibold text-left pl-6">
                  Nombre
                </th>
                <th className="py-3 bg-gray-50 rounded-xl font-semibold">
                  Acción
                </th>
                <th className="py-3 bg-gray-50 rounded-xl font-semibold">
                  Fecha
                </th>
              </tr>
            </thead>

            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="bg-gray-50">
                  
                  <td className="py-5 font-semibold text-gray-700 text-left pl-6 rounded-l-2xl">
                    {log.nombre}
                  </td>

                  <td className="py-5 font-medium text-gray-600">
                    {log.accion}
                  </td>

                  <td className="py-5 rounded-r-2xl">
                    <span className="bg-purple-100 text-gray-700 px-6 py-2 rounded-full font-medium">
                      {log.fecha}
                    </span>
                  </td>

                </tr>
              ))}
            </tbody>

          </table>
        </div>

        {/* Paginación */}
        <div className="flex justify-center items-center mt-10 gap-3 font-semibold text-gray-500">
          <button className="w-10 h-10 flex items-center justify-center bg-green-500 text-white rounded-xl shadow-md">
            1
          </button>
          <button className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors">
            2
          </button>
          <button className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors">
            3
          </button>
          <span>...</span>
          <button className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors">
            68
          </button>
        </div>

      </div>
    </div>
  );
};

export default Bitacora;