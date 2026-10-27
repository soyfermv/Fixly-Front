import ListLoading from "../ListLoading";
import React, { useState, useEffect } from 'react';
import ResidenteFormModal from './ResidenteFormModal';
import ConfirmDeleteModal from '../ViewsAdministracion/ConfirmDeleteModal';
import { UserPlus, Search, Pencil, Trash2, Mail } from 'lucide-react';
import Pagination from '../Paginacion';
import { showMessage } from '../../Utils/systemMessages';
import { 
  getResidentes,
  createResidente,
  updateResidente,
  deleteResidente 
} from "../../services/authServiceTemp";

const ListadoResidentes = () => {

  const [residentes, setResidentes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalMode, setModalMode] = useState('add');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [selectedResidente, setSelectedResidente] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [residentesPerPage, setResidentesPerPage] = useState(() => Number(localStorage.getItem('residentes_perPage')) || 5);

  const indexOfLast = currentPage * residentesPerPage;
  const indexOfFirst = indexOfLast - residentesPerPage;
  const currentResidentes = residentes.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(residentes.length / residentesPerPage);

  const fetchResidentes = async () => {
    setLoading(true);
    try {
      const res = await getResidentes();
      const data = Array.isArray(res.data) ? res.data : res.data.data ?? [];
      setResidentes(data);
    } catch (error) {
      console.error(error);
      showMessage('No se pudo cargar el listado de residentes. Vuelve a intentarlo.', { title: 'Error al cargar', variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResidentes();
  }, []);

  const handlePageSizeChange = (newSize) => {
    setResidentesPerPage(newSize);
    setCurrentPage(1);
    localStorage.setItem('residentes_perPage', newSize);
  };

  const handleOpenAdd = () => {
    setModalMode('add');
    setSelectedResidente(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (res) => {
    setModalMode('edit');
    setSelectedResidente(res);
    setIsFormOpen(true);
  };

  const handleOpenDelete = (res) => {
    setSelectedResidente(res);
    setDeleteError(''); setIsDeleteOpen(true);
  };

  const handleSave = async (data) => {
    try {
      if (modalMode === 'edit') {
        data.append('id_rol', 2);
        await updateResidente(selectedResidente.id, data);
      } else {
        data.append('id_rol', 2);
        await createResidente(data);
      }

      await fetchResidentes();
      setIsFormOpen(false);
      showMessage(modalMode === 'edit' ? 'Residente actualizado correctamente.' : 'Residente creado correctamente.', { title: 'Cambios guardados', variant: 'success' });

    } catch (error) {
      console.error("ERROR:", error.response?.data || error);
      const response = error.response?.data;
      showMessage(Object.values(response?.errors ?? {}).flat().join('\n') || response?.message || 'No se pudo guardar al residente.', { title: 'No se pudo guardar', variant: 'error' });
    }
  };

  const handleConfirmDelete = async () => {
    if (deleting) return;
    setDeleting(true); setDeleteError('');
    try {
      await deleteResidente(selectedResidente.id);
      await fetchResidentes();
      setIsDeleteOpen(false);
    } catch (error) {
      setDeleteError(error.response?.data?.message || 'No se pudo eliminar. Vuelve a intentarlo.');
    } finally { setDeleting(false); }
  };
  return (
    <div aria-busy={loading} className="w-full p-4 md:p-6 bg-gray-100 min-h-screen">
      <div aria-busy={loading} className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100 relative min-h-[260px]">
        {loading && <ListLoading overlay />}

        {/* HEADER */}
        <div className="flex flex-col md:flex-row items-center gap-4 mb-6 md:mb-10">
          <select className="bg-gray-100 text-gray-600 py-2 md:py-3 px-4 md:px-6 rounded-2xl outline-none w-full md:w-40 font-medium cursor-pointer text-sm md:text-base">
            <option>Todos</option><option>Palmeras</option><option>Villareal</option>
          </select>
          <div className="relative flex-grow w-full md:w-auto">
            <input type="text" className="w-full bg-gray-100 py-2 md:py-3 pl-10 pr-4 md:pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400 text-sm md:text-base" placeholder="Buscar por nombre o lote..." />
            <Search className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          </div>
          <button className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-colors text-sm md:text-base w-full md:w-auto">Filtrar</button>
          <button onClick={handleOpenAdd} className="flex items-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-all shadow-lg text-sm md:text-base">
            Agregar residente <UserPlus size={18} />
          </button>
        </div>

        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full border-separate border-spacing-y-3 text-center min-w-[900px]">
            <thead>
              <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
                <th className="py-2 md:py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Residente</th>
                <th className="py-2 md:py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Correo</th>
                <th className="py-2 md:py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Fraccionamiento</th>
                <th className="py-2 md:py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Lote</th>
                <th className="py-2 md:py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Tipo</th>
                <th className="py-2 md:py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Celular</th>
                <th className="py-2 md:py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Opciones</th>
              </tr>
            </thead>

            <tbody>
              {currentResidentes.map((res) => (
                <tr key={res.id} className="bg-gray-50 group">
                  <td className="py-2 md:py-5 px-6 font-semibold text-gray-700 whitespace-nowrap rounded-l-2xl">
                    <div className="flex items-center gap-3">
                      {res.foto_perfil ? (
                        <img
                          src={res.foto_perfil}
                          alt={res.nombre}
                          className="w-10 h-10 rounded-full object-cover shrink-0 border border-gray-200"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-[#1632A6] flex items-center justify-center text-white font-bold text-sm shrink-0">
                          {res.nombre?.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <span>{res.nombre}</span>
                    </div>
                  </td>
                  <td className="py-2 md:py-5 px-6 font-medium text-gray-600 whitespace-nowrap">
                    <div className="flex items-center justify-center gap-2">
                      <Mail size={14} className="text-gray-400" />
                      {res.email}
                    </div>
                  </td>
                  <td className="py-2 md:py-5 px-6 font-medium text-gray-600 whitespace-nowrap">{res.fraccionamiento}</td>
                  <td className="py-2 md:py-5 px-6 font-medium text-gray-600">{res.lote || 'Sin lote asignado'}</td>
                  <td className="py-3 md:py-5 px-6 text-center whitespace-nowrap">
                    <span className="bg-gray-100 text-gray-700 px-6 py-2 rounded-full font-medium text-sm whitespace-nowrap inline-block">
                      {res.tipousuario}
                    </span>
                  </td>
                  <td className="py-2 md:py-5 px-6 whitespace-nowrap">
                    <a href={`tel:${res.telefono}`} className="inline-flex items-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-500 px-3 py-1.5 rounded-xl transition-all">
                      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      <span className="text-sm font-medium tabular-nums">{res.telefono}</span>
                    </a>
                  </td>
                  <td className="py-2 md:py-5 px-6 whitespace-nowrap rounded-r-2xl">
                    <div className="flex justify-center gap-3">
                      <button onClick={() => handleOpenEdit(res)} className="w-12 h-12 flex items-center justify-center rounded-xl bg-emerald-100 hover:bg-emerald-500 hover:text-white text-emerald-600 transition-all shadow-sm"><Pencil size={16} /></button>
                      <button onClick={() => handleOpenDelete(res)} className="w-12 h-12 flex items-center justify-center rounded-xl bg-rose-100 hover:bg-rose-500 hover:text-white text-rose-600 transition-all shadow-sm"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination currentPage={currentPage} totalPages={totalPages} totalRecords={residentes.length} pageSize={residentesPerPage} onPageChange={setCurrentPage} onPageSizeChange={handlePageSizeChange} />
      </div>
      <ResidenteFormModal isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} mode={modalMode} initialData={selectedResidente} onSave={handleSave}/>
      <ConfirmDeleteModal error={deleteError} loading={deleting} isOpen={isDeleteOpen} onClose={() => { if (!deleting) setIsDeleteOpen(false); }} userName={selectedResidente?.nombre} onConfirm={handleConfirmDelete}/>
    </div>
  );
};

export default ListadoResidentes;
