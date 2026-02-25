import React, { useState } from 'react';
import { USUARIOS_DATA } from '../../data/mockData';
import { UserPlus, Search } from 'lucide-react';
import UsuarioFormModal from './UsuarioFormModal';
import ConfirmDeleteModal from './ConfirmDeleteModal';

const ListadoUsuario = () => {
  const [usuarios] = useState(USUARIOS_DATA);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [modalMode, setModalMode] = useState('add');

  const handleOpenAdd = () => {
    setModalMode('add');
    setSelectedUser(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (user) => {
    setModalMode('edit');
    setSelectedUser(user);
    setIsFormOpen(true);
  };

  const handleOpenDelete = (user) => {
    setSelectedUser(user);
    setIsDeleteOpen(true);
  };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen font-sans">

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-gray-800 tracking-tight uppercase">
          USUARIOS
        </h2>

        <button 
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-all shadow-lg text-sm md:text-base w-full md:w-auto"
        >
          <span className="whitespace-nowrap">Agregar usuario</span> <UserPlus size={18} />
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
            <Search
              className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
          </div>

          <button className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-colors text-sm md:text-base w-full md:w-auto">
            Filtrar
          </button>
        </div>

        {/* Tabla Responsiva */}
        <div className="overflow-x-auto scrollbar-hide">
          {/* Subimos el min-w a 850px para asegurar el espaciado entre las 4 columnas */}
          <table className="w-full border-separate border-spacing-y-3 text-center min-w-[850px]">
            <thead>
              <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
                {/* Añadimos px-6 y whitespace-nowrap para homogeneidad */}
                <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Nombre</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Dirección</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Número celular</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Opciones</th>
              </tr>
            </thead>

            <tbody>
              {usuarios.map((user) => (
                <tr key={user.id} className="bg-gray-50 group">
                  {/* Quitamos 'truncate' y usamos px-6 con whitespace-nowrap */}
                  <td className="py-2 md:py-5 px-6 font-semibold text-gray-700 whitespace-nowrap rounded-l-2xl">
                    {user.nombre}
                  </td>

                  <td className="py-2 md:py-5 px-6 font-medium text-gray-600 whitespace-nowrap text-left">
                    {user.direccion}
                  </td>

                  <td className="py-2 md:py-5 px-6 font-medium text-gray-700 tracking-wide whitespace-nowrap">
                    {user.celular}
                  </td>

                  <td className="py-2 md:py-5 px-6 rounded-r-2xl whitespace-nowrap">
                    <div className="flex flex-col sm:flex-row justify-center gap-2 sm:gap-3">
                      <button 
                        onClick={() => handleOpenEdit(user)}
                        className="bg-emerald-400 hover:bg-emerald-500 text-white px-4 md:px-6 py-1 md:py-2 rounded-full text-xs md:text-sm font-semibold shadow-sm transition-all w-full sm:w-auto"
                      >
                        Editar
                      </button>

                      <button 
                        onClick={() => handleOpenDelete(user)}
                        className="bg-rose-400 hover:bg-rose-500 text-white px-4 md:px-6 py-1 md:py-2 rounded-full text-xs md:text-sm font-semibold shadow-sm transition-all w-full sm:w-auto"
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

        {/* Paginación */}
        <div className="flex flex-wrap justify-center items-center mt-6 md:mt-10 gap-2 md:gap-3 font-semibold text-gray-500">
          <button className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center bg-green-500 text-white rounded-xl shadow-md text-sm md:text-base">1</button>
          <button className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors text-sm md:text-base border border-gray-100">2</button>
          <span className="text-sm md:text-base px-2">...</span>
          <button className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors text-sm md:text-base border border-gray-100">68</button>
        </div>

      </div>

      <UsuarioFormModal 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)}
        mode={modalMode}
        initialData={selectedUser}
        onSave={() => setIsFormOpen(false)}
      />

      <ConfirmDeleteModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        userName={selectedUser?.nombre}
        onConfirm={() => setIsDeleteOpen(false)}
      />
    </div>
  );
};

export default ListadoUsuario;