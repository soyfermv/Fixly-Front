import React, { useState } from 'react';
import { STATUS_DATA } from '../../data/mockData';
import { Search, Plus } from 'lucide-react';

const ListadoStatus = () => {
  const [usuarios, setUsuarios] = useState(STATUS_DATA);

  // Helper para estilos de status
  const getStatusStyles = (estatus) => {
    switch (estatus) {
      case "En proceso":
        return "bg-yellow-100 text-yellow-800";
      case "Finalizado":
        return "bg-green-100 text-green-800";
      case "Pendiente":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // Función para agregar un nuevo status (ejemplo simple)
  const agregarStatus = () => {
    const nuevoId = usuarios.length + 1;
    const nuevoStatus = {
      id: nuevoId,
      estatus: "En proceso"
    };
    setUsuarios([...usuarios, nuevoStatus]);
  };

  // Función para editar un status (ejemplo simple)
  const editarStatus = (id) => {
    const nuevoEstatus = prompt("Ingrese el nuevo status:");
    if (nuevoEstatus) {
      setUsuarios(usuarios.map(u => u.id === id ? { ...u, estatus: nuevoEstatus } : u));
    }
  };

  // Función para eliminar un status
  const eliminarStatus = (id) => {
    if (window.confirm("¿Desea eliminar este status?")) {
      setUsuarios(usuarios.filter(u => u.id !== id));
    }
  };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen">

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 tracking-tight">
          Proceso de pagos
        </h2>

        {/* Botón Agregar Status */}
        <button
          onClick={agregarStatus}
          className="flex items-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-all shadow-lg text-sm md:text-base"
        > Agregar Status
          <Plus size={18} />
         
        </button>
      </div>

      {/* Card */}
      <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100">

        {/* Filtros */}
        <div className="flex flex-col md:flex-row items-center gap-4 mb-6 md:mb-10">
          <select className="bg-gray-100 text-gray-600 py-2 md:py-3 px-4 md:px-6 rounded-2xl outline-none w-full md:w-40 font-medium cursor-pointer text-sm md:text-base">
            <option>Todos</option>
          </select>

          <div className="relative flex-grow w-full md:w-auto">
            <input
              type="text"
              className="w-full bg-gray-100 py-2 md:py-3 pl-10 pr-4 md:pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400 text-sm md:text-base"
              placeholder="Buscar..."
            />
          </div>

          <button className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-colors text-sm md:text-base w-full md:w-auto">
            Filtrar
          </button>
        </div>

        {/* Tabla */}
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-y-3 text-center min-w-[500px] md:min-w-full">
            <thead>
              <tr className="text-gray-600 text-xs md:text-sm font-bold">
                <th className="py-2 md:py-3 bg-gray-50 rounded-xl">ID</th>
                <th className="py-2 md:py-3 bg-gray-50 rounded-xl">Status</th>
                <th className="py-2 md:py-3 bg-gray-50 rounded-xl">Opciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((user) => (
                <tr key={user.id} className="bg-gray-50">
                  <td className="py-2 md:py-5 font-semibold text-gray-700">{user.id}</td>
                  <td className="py-2 md:py-5">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusStyles(user.estatus)}`}>
                      {user.estatus}
                    </span>
                  </td>
                  <td className="py-2 md:py-5">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => editarStatus(user.id)}
                        className="bg-emerald-400 hover:bg-emerald-500 text-white px-4 py-1 rounded-full text-xs md:text-sm font-semibold shadow-sm transition-all"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => eliminarStatus(user.id)}
                        className="bg-rose-400 hover:bg-rose-500 text-white px-4 py-1 rounded-full text-xs md:text-sm font-semibold shadow-sm transition-all"
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
};

export default ListadoStatus;