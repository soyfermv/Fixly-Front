import ListLoading from "../ListLoading";
import React, { useState, useEffect, useCallback } from 'react';
import { Bell, Search, Info, Edit, Trash2, Plus, MapPin } from 'lucide-react';
import AvisoFormModal from './AvisoFormModal';
import ConfirmDeleteModal from '../ViewsAdministracion/ConfirmDeleteModal';


import {
  getAvisos,
  createAviso,
  updateAviso,
  deleteAviso
} from '../../services/authServiceTemp';

const Avisos = () => {
  const [avisos, setAvisos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedAviso, setSelectedAviso] = useState(null);
  const [modalMode, setModalMode] = useState('add');



  const obtenerAvisos = useCallback(() => {
    return getAvisos().then(({ data }) => {
      setAvisos(Array.isArray(data) ? data : data.data || data.avisos || []);
      setError('');
    }).catch(() => {
      setError('No se pudieron cargar los avisos. Vuelve a intentarlo.');
      setAvisos([]);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => { obtenerAvisos(); }, [obtenerAvisos]);

  //  GUARDAR / EDITAR
  const handleSave = async (formData) => {
    try {
      if (modalMode === 'add') {
        await createAviso(formData);
      } else {
        await updateAviso(selectedAviso.id, formData);
      }

      setLoading(true);
      await obtenerAvisos();
      setIsFormOpen(false);
    } catch (error) {
      setError(error.response?.data?.message || 'No se pudo guardar el cambio. Vuelve a intentarlo.');
    }
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteAviso(selectedAviso.id);

      setLoading(true);
      await obtenerAvisos();
      setIsDeleteOpen(false);
    } catch (error) {
      setError(error.response?.data?.message || 'No se pudo eliminar el aviso.');
    }
  };

  const handleOpenAdd = () => {
    setModalMode('add');
    setSelectedAviso(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (aviso) => {
    setModalMode('edit');
    setSelectedAviso(aviso);
    setIsFormOpen(true);
  };

  const handleOpenDelete = (aviso) => {
    setSelectedAviso(aviso);
    setIsDeleteOpen(true);
  };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen font-sans">
      {error && <p role="alert" className="mb-4 text-sm text-red-600">{error}</p>}
      <div aria-busy={loading} className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100 relative min-h-[260px]">
        {loading && <ListLoading overlay />}

        {/* HEADER */}
        <div className="flex flex-col md:flex-row items-center gap-4 mb-10">
          <select className="bg-gray-100 border-none text-gray-600 py-3 px-6 rounded-2xl outline-none w-full md:w-48 font-medium cursor-pointer text-sm">
            <option>Todos los avisos</option>
          </select>

          <div className="relative flex-grow w-full md:w-auto">
            <input
              type="text"
              className="w-full bg-gray-100 border-none py-3 pl-12 pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400 text-sm"
              placeholder="Buscar aviso..."
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          </div>

          <button className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-6 py-3 rounded-full font-semibold text-sm">
            Filtrar
          </button>

          <button
            onClick={handleOpenAdd}
            className="flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-8 py-3 rounded-full font-semibold shadow-lg text-sm"
          >
            Agregar aviso <Plus size={18} />
          </button>
        </div>

        {/* GRID */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {avisos.length > 0 ? (
            avisos.map(aviso => (
              <div key={aviso.id} className="group relative">
                <div className="p-6 md:p-8 rounded-[1.5rem] h-full shadow-sm border border-black/5 bg-blue-50 hover:scale-[1.01] transition">

                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4">

                    <div className="flex items-start gap-3">
                      <div className="bg-[#1d3557] text-white p-1.5 rounded-full mt-1">
                        <Info size={14} />
                      </div>
                      <div>
                        <h5 className="font-bold text-gray-800 text-lg">
                          {aviso.titulo}
                        </h5>

                        <div className="flex items-center gap-1 mt-1 text-[#1632A6] text-[10px] uppercase font-bold">
                          <MapPin size={10} />
                          {aviso.fraccionamiento?.nombre || 'General'}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-row sm:flex-col items-center gap-3 w-full sm:w-auto justify-between">
                      <span className="text-xs font-bold text-gray-500 bg-white px-4 py-1.5 rounded-full shadow-sm">
                        {new Date(aviso.fecha).toLocaleDateString('es-MX', {
                          day: '2-digit',
                          month: 'short'
                        })}
                      </span>

                      <div className="flex gap-2 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition">
                        <button
                          onClick={() => handleOpenEdit(aviso)}
                          className="p-2.5 bg-emerald-400 text-white rounded-full hover:bg-emerald-500"
                        >
                          <Edit size={14} />
                        </button>

                        <button
                          onClick={() => handleOpenDelete(aviso)}
                          className="p-2.5 bg-rose-400 text-white rounded-full hover:bg-rose-500"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <p className="text-gray-600 mt-6 text-sm">
                    {aviso.descripcion}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500">No hay avisos disponibles</p>
          )}
        </div>
      </div>

      {/* MODALES */}
      <AvisoFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        mode={modalMode}
        initialData={selectedAviso}
        onSave={handleSave}
      />

      <ConfirmDeleteModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        userName={selectedAviso?.titulo}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default Avisos;
