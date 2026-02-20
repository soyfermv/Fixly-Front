import React, { useState } from 'react';
import { USUARIOS_DATA } from '../../data/mockData'; // Importación nueva
import { UserPlus, Search } from 'lucide-react';

const ListadoUsuario = () => {
  const [usuarios] = useState(USUARIOS_DATA); // Ahora usa el mockData

  return (
    <div className="w-full p-4 md:p-6 bg-gray-50 min-h-screen">
      {

      }
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-gray-800 tracking-tight uppercase">USUARIOS</h2>
        <button className="flex items-center gap-2 bg-[#1d3557] hover:bg-[#2b4b7a] text-white px-8 py-3 rounded-full font-bold transition-all shadow-lg text-sm">
          Agregar usuario <UserPlus size={18} />
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] p-8 md:p-10 shadow-xl border border-gray-100 min-h-[500px]">
        {

        }
        <div className="flex flex-col md:flex-row items-center gap-4 mb-10">
          <select className="bg-gray-100 border-none text-gray-600 py-3 px-6 rounded-2xl outline-none w-full md:w-32 font-medium cursor-pointer">
            <option>Todos</option>
          </select>
          <div className="relative flex-grow w-full">
            <input type="text" className="w-full bg-gray-100 border-none py-3 pl-12 pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400" placeholder="Buscar..." />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          </div>
          <button className="bg-gray-400 text-white px-8 py-3 rounded-full font-bold hover:bg-gray-500 transition-colors">Filtrar</button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-y-4">
            <thead>
              <tr className="text-gray-400">
                <th className="pb-4 font-bold border border-gray-100 rounded-xl py-2 uppercase text-xs">Nombre</th>
                <th className="pb-4 font-bold border border-gray-100 rounded-xl py-2 uppercase text-xs">Dirección</th>
                <th className="pb-4 font-bold border border-gray-100 rounded-xl py-2 uppercase text-xs">Número celular</th>
                <th className="pb-4 font-bold border border-gray-100 rounded-xl py-2 uppercase text-xs">Opciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((user) => (
                <tr key={user.id} className="text-center group">
                  <td className="py-6 font-bold text-gray-700 text-xl border-y border-l border-gray-50 rounded-l-2xl">{user.nombre}</td>
                  <td className="py-6 font-bold text-gray-500 text-xl border-y border-gray-50">{user.direccion}</td>
                  <td className="py-6 font-bold text-gray-600 text-xl border-y border-gray-50 tracking-wider">{user.celular}</td>
                  <td className="py-6 border-y border-r border-gray-50 rounded-r-2xl px-4">
                    <div className="flex justify-center gap-3">
                      <button className="bg-[#50d396] text-white px-6 py-2 rounded-full font-bold text-[10px] uppercase shadow-sm active:scale-95 transition-transform">Editar</button>
                      <button className="bg-[#e97293] text-white px-6 py-2 rounded-full font-bold text-[10px] uppercase shadow-sm active:scale-95 transition-transform">Eliminar</button>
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

export default ListadoUsuario;