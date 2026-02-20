import React, { useState } from 'react';
import { BITACORA_DATA } from '../../data/mockData';
import { Download } from 'lucide-react';

const Bitacora = () => {
  const [logs] = useState(BITACORA_DATA);

  return (
    <div className="w-full p-4 md:p-6 bg-gray-50 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-gray-800 tracking-tight uppercase">BITÁCORA</h2>
        <button className="flex items-center gap-2 bg-[#1d3557] hover:bg-[#2b4b7a] text-white px-8 py-3 rounded-full font-bold transition-all shadow-lg text-sm">
          Descargar <Download size={18} />
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] p-8 md:p-10 shadow-xl border border-gray-100 min-h-[500px]">
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-y-4">
            <thead>
              <tr className="text-gray-400">
                <th className="pb-4 font-bold text-left ps-8 uppercase text-xs tracking-wider">Nombre</th>
                <th className="pb-4 font-bold text-center uppercase text-xs tracking-wider">Acción</th>
                <th className="pb-4 font-bold text-center uppercase text-xs tracking-wider">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="text-center group transition-colors">
                  <td className="py-6 font-bold text-gray-700 text-xl text-left ps-8 border-y border-l border-gray-50 rounded-l-2xl">{log.nombre}</td>
                  <td className="py-6 font-bold text-gray-500 text-xl border-y border-gray-50">{log.accion}</td>
                  <td className="py-6 border-y border-r border-gray-50 rounded-r-2xl">
                    <span className="px-5 py-2 rounded-full font-bold text-xs bg-purple-50 text-purple-700 border border-purple-100">
                      {log.fecha}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {
          
        }
        <div className="flex justify-center items-center mt-12 gap-3 font-bold text-gray-500">
          <button className="w-10 h-10 flex items-center justify-center bg-[#50d396] text-white rounded-xl shadow-md">1</button>
          <button className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors">2</button>
          <button className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors">3</button>
          <span>...</span>
          <button className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors">68</button>
        </div>
      </div>
    </div>
  );
};

export default Bitacora;