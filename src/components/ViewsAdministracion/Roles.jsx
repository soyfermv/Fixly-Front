import React, { useState } from 'react';
import { ROLES_DATA } from '../../data/mockData';
import { UserCog } from 'lucide-react';

const Roles = () => {
  const [roles] = useState(ROLES_DATA);
  return (
    <div className="w-full p-4 md:p-6 bg-gray-50 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-gray-800 tracking-tight uppercase">ROLES</h2>
        <button className="flex items-center gap-2 bg-[#1d3557] hover:bg-[#2b4b7a] text-white px-8 py-3 rounded-full font-bold transition-all shadow-lg text-sm">
          Agregar rol <UserCog size={18} />
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] p-8 md:p-10 shadow-xl border border-gray-100 min-h-[500px]">
        <div className="max-w-4xl mx-auto overflow-x-auto">
          <table className="w-full border-separate border-spacing-y-4">
            <thead>
              <tr className="text-gray-400">
                <th className="pb-4 font-bold border border-gray-100 rounded-xl py-2 uppercase text-xs w-1/2">Nombre</th>
                <th className="pb-4 font-bold border border-gray-100 rounded-xl py-2 uppercase text-xs w-1/2">Opciones</th>
              </tr>
            </thead>
            <tbody>
              {roles.map((rol) => (
                <tr key={rol.id} className="text-center group">
                  <td className="py-6 font-bold text-gray-700 text-xl border-y border-l border-gray-50 rounded-l-2xl">{rol.nombre}</td>
                  <td className="py-8 border-y border-r border-gray-50 rounded-r-2xl px-4">
                    <div className="flex justify-center gap-4">
                      <button className="bg-[#50d396] text-white px-8 py-2.5 rounded-full font-bold text-[10px] uppercase shadow-sm active:scale-95 transition-transform">Editar</button>
                      <button className="bg-[#e97293] text-white px-8 py-2.5 rounded-full font-bold text-[10px] uppercase shadow-sm active:scale-95 transition-transform">Eliminar</button>
                    </div>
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
          <span>...</span>
          <button className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors">68</button>
        </div>
      </div>
    </div>
  );
};

export default Roles;