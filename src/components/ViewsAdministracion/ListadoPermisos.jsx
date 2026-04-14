import React, { useState, useEffect } from 'react';
import { ShieldCheck, Search, Trash2, Loader2 } from 'lucide-react';
import Pagination from '../Paginacion';
import PermisoFormModal from './PermisosFormModal';
import ConfirmDeleteModal from './ConfirmDeleteModal';
import { getPermisos, createPermiso, deletePermiso } from '../../services/authServiceTemp';
import { getModulos } from '../../services/authServiceTemp';

const moduloColors = {
  'Usuarios':     'bg-blue-100 text-blue-700',
  'Residentes':   'bg-green-100 text-green-700',
  'Lotes':        'bg-orange-100 text-orange-700',
  'Pagos':        'bg-emerald-100 text-emerald-700',
  'Reportes':     'bg-rose-100 text-rose-700',
  'Roles':        'bg-purple-100 text-purple-700',
  'Avisos':       'bg-yellow-100 text-yellow-700',
  'Permisos':     'bg-sky-100 text-sky-700',
  'cargos':       'bg-cyan-100 text-cyan-700',
};

const ListadoPermisos = () => {
  const [permisos, setPermisos]         = useState([]);
  const [modulos, setModulos]           = useState([]);
  const [loading, setLoading]           = useState(false);
  const [isSaving, setIsSaving]         = useState(false);
  const [search, setSearch]             = useState('');
  const [moduloFiltro, setModuloFiltro] = useState('Todos');
  const [currentPage, setCurrentPage]   = useState(1);
  const [isFormOpen, setIsFormOpen]     = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedPermiso, setSelectedPermiso] = useState(null);
  const [permisosPerPage, setPermisosPerPage] = useState(
    () => Number(localStorage.getItem('permisos_perPage')) || 10
  );

  const fetchDatosIniciales = async () => {
    try {
      setLoading(true);
      const [{ data: permisosData }, { data: modulosData }] = await Promise.all([
        getPermisos(),
        getModulos(),
      ]);
      setPermisos(permisosData);
      setModulos(modulosData);
    } catch (error) {
      console.error('Error al cargar datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const refrescarDatos = async () => {
    try {
      const [{ data: permisosData }] = await Promise.all([
        getPermisos()
      ]);
      setPermisos(permisosData);
    } catch (error) {
      console.error('Error al refrescar:', error);
    }
  };

  useEffect(() => {
    fetchDatosIniciales();
  }, []);

  const getNombreModulo = (id_modulo) => {
    return modulos.find(m => m.id === id_modulo)?.nombre ?? 'Sin módulo';
  };

  const handlePageSizeChange = (newSize) => {
    setPermisosPerPage(newSize);
    setCurrentPage(1);
    localStorage.setItem('permisos_perPage', newSize);
  };

  const handleSave = async (formData) => {
    setIsSaving(true);
    try {
      await createPermiso(formData);
      await refrescarDatos();
      setIsFormOpen(false);
    } catch (error) {
      console.error('Error al crear permiso:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    setIsSaving(true);
    try {
      await deletePermiso(selectedPermiso.id);
      await refrescarDatos();
      const newTotal      = permisos.length - 1;
      const newTotalPages = Math.ceil(newTotal / permisosPerPage);
      if (currentPage > newTotalPages) setCurrentPage(Math.max(newTotalPages, 1));
      setIsDeleteOpen(false);
    } catch (error) {
      console.error('Error al eliminar permiso:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const filtrados = permisos.filter(p => {
    const nombreModulo    = getNombreModulo(p.id_modulo);
    const coincideBusqueda = 
      p.nombre.toLowerCase().includes(search.toLowerCase()) ||
      p.clave.toLowerCase().includes(search.toLowerCase());
    const coincideModulo  = moduloFiltro === 'Todos' || nombreModulo === moduloFiltro;
    return coincideBusqueda && coincideModulo;
  });

  const indexOfLast       = currentPage * permisosPerPage;
  const indexOfFirst      = indexOfLast - permisosPerPage;
  const currentPermisos   = filtrados.slice(indexOfFirst, indexOfLast);
  const totalPages        = Math.ceil(filtrados.length / permisosPerPage);
  const opcionesModulos   = ['Todos', ...modulos.map(m => m.nombre)];

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen font-sans">
      <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100 relative overflow-hidden">

        {loading && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] z-[60] flex items-center justify-center rounded-[2rem]">
            <Loader2 className="animate-spin text-[#1632A6]" size={40} />
          </div>
        )}

        <div className="flex flex-col md:flex-row items-center gap-4 mb-6 md:mb-10">
          <select
            value={moduloFiltro}
            onChange={e => { setModuloFiltro(e.target.value); setCurrentPage(1); }}
            className="bg-gray-100 text-gray-600 py-2 md:py-3 px-4 md:px-6 rounded-2xl outline-none w-full md:w-48 font-medium cursor-pointer text-sm md:text-base"
          >
            {opcionesModulos.map(m => <option key={m} value={m}>{m}</option>)}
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

        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full table-auto border-separate border-spacing-y-3 text-center">
            <thead>
              <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Nombre</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Clave</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Módulo</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center whitespace-nowrap">Opciones</th>
              </tr>
            </thead>
            <tbody>
              {currentPermisos.length > 0 ? (
                currentPermisos.map((permiso) => {
                  const nombreModulo = getNombreModulo(permiso.id_modulo);
                  return (
                    <tr key={permiso.id} className="bg-gray-50">
                      <td className="py-3 md:py-4 px-6 text-center font-semibold text-gray-700 whitespace-nowrap">
                        {permiso.nombre}
                      </td>
                      <td className="py-3 md:py-4 px-6 text-center">
                        <span className="font-mono text-xs bg-gray-100 text-gray-500 px-3 py-1.5 rounded-lg">
                          {permiso.clave}
                        </span>
                      </td>
                      <td className="py-3 md:py-4 px-6 text-center">
                        <span className={`px-4 py-1.5 rounded-full font-semibold text-xs whitespace-nowrap ${moduloColors[nombreModulo] ?? 'bg-gray-100 text-gray-600'}`}>
                          {nombreModulo}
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
                    </tr>
                  );
                })
              ) : (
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
          isLoading={isSaving}
        />
        <ConfirmDeleteModal
          isOpen={isDeleteOpen}
          onClose={() => setIsDeleteOpen(false)}
          userName={selectedPermiso?.nombre}
          onConfirm={handleConfirmDelete}
          isLoading={isSaving}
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