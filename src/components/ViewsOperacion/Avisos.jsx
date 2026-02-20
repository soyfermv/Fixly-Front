import React, { useState } from 'react';
import { AVISOS_DATA } from '../../data/mockData';
import { Bell, Search, Info } from 'lucide-react';

const Avisos = () => {
  const [avisos] = useState(AVISOS_DATA);

  return (
    <div className="w-full p-4 md:p-6 bg-gray-50 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-gray-800 tracking-tight uppercase">AVISOS</h2>
        <button className="flex items-center gap-2 bg-[#1d3557] hover:bg-[#2b4b7a] text-white px-8 py-3 rounded-full font-bold transition-all shadow-lg text-sm">
          Agregar aviso <Bell size={18} fill="currentColor" />
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] p-8 md:p-10 shadow-xl border border-gray-100 min-h-[500px]">
        <div className="flex flex-col md:flex-row gap-4 mb-10">
          <select className="bg-gray-100 border-none text-gray-600 py-3 px-6 rounded-2xl outline-none w-full md:w-40 font-medium cursor-pointer">
            <option>Todos</option>
          </select>
          <div className="relative flex-grow">
            <input type="text" className="w-full bg-gray-100 border-none py-3 pl-12 pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400" placeholder="Buscar aviso..." />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {avisos.map(aviso => (
            <div key={aviso.id} className="group">
              <div className={`p-6 rounded-[1.5rem] h-full shadow-sm border border-black/5 transition-transform hover:scale-[1.01] ${aviso.color || 'bg-blue-50'}`}>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="bg-[#1d3557] text-white p-1 rounded-full flex items-center justify-center">
                      <Info size={14} />
                    </div>
                    <h5 className="font-bold text-gray-800 text-lg">{aviso.titulo}</h5>
                  </div>
                  <span className="text-xs font-bold text-gray-400 bg-white/50 px-3 py-1 rounded-full border border-black/5">{aviso.fecha}</span>
                </div>
                <p className="text-gray-600 mt-4 leading-relaxed font-medium">{aviso.detalle}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Avisos;