import React, { useState } from 'react';
import { ROLES_DATA } from '../../data/mockData';
import { UserCog } from 'lucide-react';
import RoleFormModal from './RoleFormModal';
import ConfirmDeleteModal from './ConfirmDeleteModal';

const Roles = () => {
  const [roles] = useState(ROLES_DATA);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [modalMode, setModalMode] = useState('add');

  const handleOpenAdd = () => {
    setModalMode('add');
    setSelectedRole(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (rol) => {
    setModalMode('edit');
    setSelectedRole(rol);
    setIsFormOpen(true);
  };

  const handleOpenDelete = (rol) => {
    setSelectedRole(rol);
    setIsDeleteOpen(true);
  };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen font-sans">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-gray-800 tracking-tight uppercase">
          ROLES
        </h2>

        <button 
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-all shadow-lg text-sm md:text-base w-full md:w-auto"
        >
          <span className="whitespace-nowrap">Agregar rol</span> <UserCog size={18} />
        </button>
      </div>

      <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100">
        <div className="overflow-x-auto scrollbar-hide">
          {/* Añadimos min-w-[600px] para que el nombre del rol y los botones tengan aire suficiente */}
          <table className="w-full border-separate border-spacing-y-4 text-center min-w-[600px]">
            <thead>
              <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
                {/* Aplicamos px-6 y whitespace-nowrap para homogeneidad */}
                <th className="py-3 px-6 bg-gray-50 rounded-l-xl whitespace-nowrap">Nombre</th>
                <th className="py-3 px-6 bg-gray-50 rounded-r-xl whitespace-nowrap">Opciones</th>
              </tr>
            </thead>

            <tbody>
              {roles.map((rol) => (
                <tr key={rol.id} className="bg-gray-50 group">
                  {/* Celdas con px-6 para asegurar que el contenido nunca toque los bordes */}
                  <td className="py-3 md:py-5 px-6 font-semibold text-gray-700 whitespace-nowrap rounded-l-2xl">
                    {rol.nombre}
                  </td>

                  <td className="py-3 md:py-5 px-6 rounded-r-2xl whitespace-nowrap">
                    <div className="flex flex-col sm:flex-row justify-center sm:gap-4 gap-2">
                      <button 
                        onClick={() => handleOpenEdit(rol)}
                        className="bg-emerald-400 hover:bg-emerald-500 text-white px-4 md:px-6 py-1 md:py-2 rounded-full text-xs md:text-sm font-semibold shadow-sm transition-all w-full sm:w-auto"
                      >
                        Editar
                      </button>

                      <button 
                        onClick={() => handleOpenDelete(rol)}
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

        <div className="flex flex-wrap justify-center items-center mt-6 md:mt-10 gap-2 md:gap-3 font-semibold text-gray-500">
          <button className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center bg-green-500 text-white rounded-xl shadow-md text-sm md:text-base">
            1
          </button>
          <button className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors text-sm md:text-base border border-gray-100">
            2
          </button>
          <span className="text-sm md:text-base px-2">...</span>
          <button className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors text-sm md:text-base border border-gray-100">
            68
          </button>
        </div>
      </div>

      <RoleFormModal 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        mode={modalMode}
        initialData={selectedRole}
        onSave={() => setIsFormOpen(false)}
      />

      <ConfirmDeleteModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        userName={selectedRole?.nombre}
        onConfirm={() => setIsDeleteOpen(false)}
      />
    </div>
  );
};

export default Roles;