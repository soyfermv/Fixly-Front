import React, { useState, useEffect } from 'react';
import { Bell, Search, Info, Edit, Trash2, Plus, MapPin, Loader2 } from 'lucide-react';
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
  const [loading, setLoading] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedAviso, setSelectedAviso] = useState(null);
  const [modalMode, setModalMode] = useState('add');

  useEffect(() => {
    // 1. Carga inicial "fuerte" con loading
    obtenerAvisos();
  }, []);

  // Función para carga inicial (con spinner gigante)
  const obtenerAvisos = async () => {
    setLoading(true);
    try {
      const res = await getAvisos();
      const data = Array.isArray(res.data)
        ? res.data
        : res.data.data || res.data.avisos || [];
      setAvisos(data);
    } catch (error) {
      console.error("Error al obtener avisos:", error);
      setAvisos([]);
    } finally {
      setLoading(false);
    }
  };

  // 2. NUEVA: Función para refrescar "silenciosamente"
  const refrescarAvisos = async () => {
    try {
      const res = await getAvisos();
      const data = Array.isArray(res.data)
        ? res.data
        : res.data.data || res.data.avisos || [];
      setAvisos(data);
    } catch (error) {
      console.error("Error al refrescar:", error);
    }
  };

  // GUARDAR / EDITAR (Sin activar el loading de la vista principal)
  const handleSave = async (formData) => {
    try {
      if (modalMode === 'add') {
        await createAviso(formData);
      } else {
        await updateAviso(selectedAviso.id, formData);
      }
      // Refrescamos en silencio
      await refrescarAvisos();
      setIsFormOpen(false);
    } catch (error) {
      console.error("Error al guardar:", error);
    }
    // Eliminamos el setLoading(false) de aquí
  };

  // ELIMINAR (Sin activar el loading de la vista principal)
  const handleConfirmDelete = async () => {
    try {
      await deleteAviso(selectedAviso.id);
      // Refrescamos en silencio
      await refrescarAvisos();
      setIsDeleteOpen(false);
    } catch (error) {
      console.error("Error al eliminar:", error);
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
      <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100 relative overflow-hidden">

        {/* El overlay solo aparecerá cuando loading sea true (en obtenerAvisos inicial) */}
        {loading && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] z-[60] flex items-center justify-center rounded-[2rem]">
            <Loader2 className="animate-spin text-[#1632A6]" size={40} />
          </div>
        )}

        {/* HEADER (Sin cambios) */}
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

        {/* GRID (Sin cambios) */}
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
                        <h5 className="font-bold text-gray-800 text-lg">{aviso.titulo}</h5>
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
                        <button onClick={() => handleOpenEdit(aviso)} className="p-2.5 bg-emerald-400 text-white rounded-full hover:bg-emerald-500"><Edit size={14} /></button>
                        <button onClick={() => handleOpenDelete(aviso)} className="p-2.5 bg-rose-400 text-white rounded-full hover:bg-rose-500"><Trash2 size={14} /></button>
                      </div>
                    </div>
                  </div>
                  <p className="text-gray-600 mt-6 text-sm">{aviso.descripcion}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500">No hay avisos disponibles</p>
          )}
        </div>
      </div>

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