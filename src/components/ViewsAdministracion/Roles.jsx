import React, { useState, useEffect } from 'react';
import { UserCog, Pencil, Trash2, ShieldCheck, Search } from 'lucide-react';
import RoleFormModal from './RoleFormModal';
import ConfirmDeleteModal from './ConfirmDeleteModal';
import RolePermisosModal from './RolePermisosModal';
import Pagination from '../Paginacion';
import { getRoles, createRol, updateRol, deleteRol } from '../../services/authServiceTemp';

const Roles = () => {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isPermisosOpen, setIsPermisosOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [modalMode, setModalMode] = useState('add');
  const [currentPage, setCurrentPage] = useState(1);
  const [rolesPerPage, setRolesPerPage] = useState(() => Number(localStorage.getItem('roles_perPage')) || 5);

  const indexOfLast = currentPage * rolesPerPage;
  const indexOfFirst = indexOfLast - rolesPerPage;
  const currentRoles = roles.slice(indexOfFirst, indexOfLast);
  const totalPages   = Math.ceil(roles.length / rolesPerPage);

  // cargar roles
  const fetchRoles = async () => {
    try {
      setLoading(true);
      const { data } = await getRoles();
      setRoles(data);
    } catch (error) {
      console.error('Error al cargar roles:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const handlePageSizeChange = (newSize) => { 
    setRolesPerPage(newSize); 
    setCurrentPage(1); 
    localStorage.setItem('roles_perPage', newSize); 
  };

  const handleSave = async (formData) => {
    try {
      if (modalMode === 'add') {
        await createRol(formData);
      } else {
        await updateRol(selectedRole.id, formData);
      }
      await fetchRoles();
      setIsFormOpen(false);
    } catch (error) {
      console.error('Error al guardar rol:', error);
    }
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteRol(selectedRole.id);
      await fetchRoles();
      setIsDeleteOpen(false);
    } catch (error) {
      console.error('Error al eliminar rol:', error);
    }
  };

  const handleOpenAdd      = ()    => { setModalMode('add');  setSelectedRole(null); setIsFormOpen(true); };
  const handleOpenEdit     = (rol) => { setModalMode('edit'); setSelectedRole(rol);  setIsFormOpen(true); };
  const handleOpenDelete   = (rol) => { setSelectedRole(rol); setIsDeleteOpen(true); };
  const handleOpenPermisos = (rol) => { setSelectedRole(rol); setIsPermisosOpen(true); };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen font-sans">
      <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100">
        <div className="flex flex-col md:flex-row items-center gap-4 mb-6 md:mb-10">
          <select className="bg-gray-100 text-gray-600 py-2 md:py-3 px-4 md:px-6 rounded-2xl outline-none w-full md:w-40 font-medium cursor-pointer text-sm md:text-base">
            <option>Todos</option>
          </select>
          
          <div className="relative flex-grow w-full md:w-auto">
            <input 
              type="text" 
              className="w-full bg-gray-100 py-2 md:py-3 pl-10 pr-4 md:pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400 text-sm md:text-base" 
              placeholder="Buscar rol..." 
            />
            <Search className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          </div>

          <button className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-colors text-sm md:text-base w-full md:w-auto">
            Filtrar
          </button>

          <button 
            onClick={handleOpenAdd} 
            className="flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-all shadow-lg text-sm md:text-base w-full md:w-auto"
          >
            <span className="whitespace-nowrap">Agregar rol</span>
            <UserCog size={18} />
          </button>
        </div>

        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full table-auto border-separate border-spacing-y-4 text-center">
            <thead>
              <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
                <th className="py-3 px-6 bg-gray-50 rounded-l-xl text-center whitespace-nowrap">Nombre</th>
                <th className="py-3 px-6 bg-gray-50 rounded-r-xl text-center whitespace-nowrap">Opciones</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={2} className="py-10 text-gray-400 text-center">
                    Cargando roles...
                  </td>
                </tr>
              ) : currentRoles.length === 0 ? (
                <tr>
                  <td colSpan={2} className="py-10 text-gray-400 text-center">
                    No hay roles registrados
                  </td>
                </tr>
              ) : (
                currentRoles.map((rol) => (
                  <tr key={rol.id} className="bg-gray-50 group">
                    <td className="py-3 md:py-5 px-6 text-center whitespace-nowrap rounded-l-2xl">
                      <span className="bg-gray-100 text-gray-700 px-6 py-2 rounded-full font-medium text-sm whitespace-nowrap inline-block">
                        {rol.nombre}
                      </span>
                    </td>
                    <td className="rounded-r-2xl">
                      <div className="flex justify-center gap-3">
                        <button 
                          onClick={() => handleOpenPermisos(rol)} 
                          className="w-12 h-12 flex items-center justify-center rounded-xl bg-blue-100 hover:bg-blue-500 hover:text-white text-blue-600 transition-all shadow-sm"
                          title="Asignar permisos"
                        >
                          <ShieldCheck size={16} />
                        </button>
                        <button onClick={() => handleOpenEdit(rol)} className="w-12 h-12 flex items-center justify-center rounded-xl bg-emerald-100 hover:bg-emerald-500 hover:text-white text-emerald-600 transition-all shadow-sm">
                          <Pencil size={16} />
                        </button>
                        <button onClick={() => handleOpenDelete(rol)} className="w-12 h-12 flex items-center justify-center rounded-xl bg-rose-100 hover:bg-rose-500 hover:text-white text-rose-600 transition-all shadow-sm">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        <Pagination 
          currentPage={currentPage} 
          totalPages={totalPages} 
          totalRecords={roles.length} 
          pageSize={rolesPerPage} 
          onPageChange={setCurrentPage} 
          onPageSizeChange={handlePageSizeChange} 
        />
      </div>

      <RoleFormModal 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        mode={modalMode} 
        initialData={selectedRole} 
        onSave={handleSave}
      />
      <ConfirmDeleteModal 
        isOpen={isDeleteOpen} 
        onClose={() => setIsDeleteOpen(false)} 
        userName={selectedRole?.nombre} 
        onConfirm={handleConfirmDelete}
      />
      <RolePermisosModal 
        isOpen={isPermisosOpen} 
        onClose={() => setIsPermisosOpen(false)} 
        rol={selectedRole} 
      />
    </div>
  );
};

export default Roles;