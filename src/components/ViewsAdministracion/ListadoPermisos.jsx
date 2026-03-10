import React, { useState } from 'react';
import { PERMISOS_DATA } from '../../data/mockData';
import { ShieldCheck, Search,Trash2 } from 'lucide-react';
import Pagination from '../Paginacion';
import PermisoFormModal from './PermisosFormModal';
import ConfirmDeleteModal from './ConfirmDeleteModal';
// Aplanar todos los permisos de todos los módulos en un solo arreglo
const todosLosPermisos = PERMISOS_DATA.flatMap(grupo =>
  grupo.permisos.map(p => ({ ...p, modulo: grupo.modulo }))
);

const moduloColors = {
  'Usuarios':     'bg-blue-100 text-blue-700',
  'Residentes':   'bg-green-100 text-green-700',
  'Lotes':        'bg-orange-100 text-orange-700',
  'Pagos':        'bg-emerald-100 text-emerald-700',
  'Reportes':     'bg-rose-100 text-rose-700',
  'Roles':        'bg-purple-100 text-purple-700',
  'Avisos':       'bg-yellow-100 text-yellow-700',
  'Status-pagos': 'bg-sky-100 text-sky-700',
};

const ListadoPermisos = () => {
  const [permisos, setPermisos] = useState(todosLosPermisos);
  const [search, setSearch] = useState('');
  const [moduloFiltro, setModuloFiltro] = useState('Todos');
  const [currentPage, setCurrentPage] = useState(1);
  const [permisosPerPage, setPermisosPerPage] = useState(
    () => Number(localStorage.getItem('permisos_perPage')) || 10
  );

  const handlePageSizeChange = (newSize) => {
    setPermisosPerPage(newSize);
    setCurrentPage(1);
    localStorage.setItem('permisos_perPage', newSize);
  };

  const handleSave = (formData) => {
    const nuevoId = Math.max(...permisos.map(p => p.id)) + 1;
    setPermisos(prev => [...prev, { id: nuevoId, ...formData }]);
    setIsFormOpen(false);
  };

  const handleConfirmDelete = () => {
    setPermisos(prev => prev.filter(p => p.id !== selectedPermiso.id));
    const newTotal = permisos.length - 1;
    const newTotalPages = Math.ceil(newTotal / permisosPerPage);
    if (currentPage > newTotalPages) setCurrentPage(Math.max(newTotalPages, 1));
    setIsDeleteOpen(false);
  };
  // Filtrar por búsqueda y módulo
  const filtrados = permisos.filter(p => {
    const coincideBusqueda =
      p.nombre.toLowerCase().includes(search.toLowerCase()) ||
      p.clave.toLowerCase().includes(search.toLowerCase());
    const coincideModulo = moduloFiltro === 'Todos' || p.modulo === moduloFiltro;
    return coincideBusqueda && coincideModulo;
  });

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedPermiso, setSelectedPermiso] = useState(null);


  const indexOfLast    = currentPage * permisosPerPage;
  const indexOfFirst   = indexOfLast - permisosPerPage;
  const currentPermisos = filtrados.slice(indexOfFirst, indexOfLast);
  const totalPages     = Math.ceil(filtrados.length / permisosPerPage);

  const modulos = ['Todos', ...PERMISOS_DATA.map(g => g.modulo)];

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen font-sans">
      <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100">

        {/* Toolbar */}
        <div className="flex flex-col md:flex-row items-center gap-4 mb-6 md:mb-10">
          <select
            value={moduloFiltro}
            onChange={e => { setModuloFiltro(e.target.value); setCurrentPage(1); }}
            className="bg-gray-100 text-gray-600 py-2 md:py-3 px-4 md:px-6 rounded-2xl outline-none w-full md:w-48 font-medium cursor-pointer text-sm md:text-base"
          >
            {modulos.map(m => <option key={m} value={m}>{m}</option>)}
          </select>

          <div className="relative flex-grow w-full md:w-auto">
            <input
              type="text"
              value={search}
              onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
              className="w-full bg-gray-100 py-2 md:py-3 pl-10 pr-4 md:pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400 text-sm md:text-base"
              placeholder="Buscar por nombre o clave..."
            />
            <Search className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          </div>

          {/* Contador */}
          <div className="flex items-center gap-2 bg-[#1632A6]/10 text-[#1632A6] px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap">
            <ShieldCheck size={16} />
            {filtrados.length} permiso{filtrados.length !== 1 ? 's' : ''}
          </div>
          <button
            onClick={() => setIsFormOpen(true)}
            className="flex items-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-6 py-2.5 rounded-full font-semibold transition-all shadow-lg text-sm whitespace-nowrap"
          >
            <span>Agregar permiso</span><ShieldCheck size={16} />
          </button>
        </div>

        {/* Tabla */}
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full table-auto border-separate border-spacing-y-3 text-center">
            <thead>
              <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">#</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Nombre</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Clave</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Opciones</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Módulo</th>
              </tr>
            </thead>
            <tbody>
              {currentPermisos.length > 0 ? currentPermisos.map((permiso) => (
                <tr key={permiso.id} className="bg-gray-50">
                  <td className="py-3 md:py-4 px-6 text-center text-gray-400 font-medium text-sm rounded-l-2xl">
                    {permiso.id}
                  </td>
                  <td className="py-3 md:py-4 px-6 text-center font-semibold text-gray-700 whitespace-nowrap">
                    {permiso.nombre}
                  </td>
                  <td className="py-3 md:py-4 px-6 text-center">
                    <span className="font-mono text-xs bg-gray-100 text-gray-500 px-3 py-1.5 rounded-lg">
                      {permiso.clave}
                    </span>
                  </td>
                  <td className="py-3 md:py-4 px-6 text-center rounded-r-2xl">
                    <button
                      onClick={() => { setSelectedPermiso(permiso); setIsDeleteOpen(true); }}
                      className="w-10 h-10 flex items-center justify-center rounded-xl bg-rose-100 hover:bg-rose-500 hover:text-white text-rose-600 transition-all shadow-sm mx-auto"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                  <td className="py-3 md:py-4 px-6 text-center rounded-r-2xl">
                    <span className={`px-4 py-1.5 rounded-full font-semibold text-xs whitespace-nowrap ${moduloColors[permiso.modulo] ?? 'bg-gray-100 text-gray-600'}`}>
                      {permiso.modulo}
                    </span>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="py-12 text-gray-400 text-sm">
                    No se encontraron permisos
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <PermisoFormModal
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          onSave={handleSave}
        />
        <ConfirmDeleteModal
          isOpen={isDeleteOpen}
          onClose={() => setIsDeleteOpen(false)}
          userName={selectedPermiso?.nombre}
          onConfirm={handleConfirmDelete}
        />
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalRecords={filtrados.length}
          pageSize={permisosPerPage}
          onPageChange={setCurrentPage}
          onPageSizeChange={handlePageSizeChange}
        />
      </div>
    </div>
      
  );
};

export default ListadoPermisos;