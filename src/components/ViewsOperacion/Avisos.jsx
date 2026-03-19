import React, { useState } from 'react';
import { AVISOS_DATA } from '../../data/mockData';
import { Bell, Search, Info, Edit, Trash2, Plus, MapPin } from 'lucide-react';
import AvisoFormModal from './AvisoFormModal';
import ConfirmDeleteModal from '../ViewsAdministracion/ConfirmDeleteModal';

const Avisos = () => {
  // Se habilitó setAvisos para manejar el estado
  const [avisos, setAvisos] = useState(AVISOS_DATA);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedAviso, setSelectedAviso] = useState(null);
  const [modalMode, setModalMode] = useState('add');

  // Lógica para Guardar y Editar
  const handleSave = (formData) => {
    if (modalMode === 'add') {
      const nuevoId = avisos.length > 0 ? Math.max(...avisos.map(a => a.id)) + 1 : 1;
      // Agregamos la fecha actual automáticamente para el nuevo aviso
      const nuevaFecha = new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
      setAvisos(prev => [{ id: nuevoId, fecha: nuevaFecha, ...formData }, ...prev]);
    } else {
      setAvisos(prev => prev.map(a => a.id === selectedAviso.id ? { ...a, ...formData } : a));
    }
    setIsFormOpen(false);
  };

  // Lógica para Eliminar
  const handleConfirmDelete = () => {
    setAvisos(prev => prev.filter(a => a.id !== selectedAviso.id));
    setIsDeleteOpen(false);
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
      <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100">
        <div className="flex flex-col md:flex-row items-center gap-4 mb-10">
          <select className="bg-gray-100 border-none text-gray-600 py-3 px-6 rounded-2xl outline-none w-full md:w-48 font-medium cursor-pointer text-sm">
            <option>Todos los avisos</option>
          </select>
          
          <div className="relative flex-grow w-full md:w-auto">
            <input 
              type="text" 
              className="w-full bg-gray-100 border-none py-3 pl-12 pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400 text-sm" 
              placeholder="Buscar aviso por título o fraccionamiento..." 
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          </div>

          <button className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-6 md:px-8 py-3 rounded-full font-semibold transition-colors text-sm md:text-base w-full md:w-auto">
            Filtrar
          </button>

          <button 
            onClick={handleOpenAdd} 
            className="flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-8 py-3 rounded-full font-semibold transition-all shadow-lg text-sm md:text-base w-full md:w-auto"
          >
            <span className="whitespace-nowrap">Agregar aviso</span> <Plus size={18} />
          </button>
        </div>

        {/* Grid de Avisos - Homogéneo */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {avisos.map(aviso => (
            <div key={aviso.id} className="group relative">
              <div className={`p-6 md:p-8 rounded-[1.5rem] h-full shadow-sm border border-black/5 transition-transform hover:scale-[1.01] ${aviso.color || 'bg-blue-50'}`}>
                
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                  <div className="flex items-start gap-3">
                    <div className="bg-[#1d3557] text-white p-1.5 rounded-full flex-shrink-0 mt-1">
                      <Info size={14} />
                    </div>
                    <div>
                      <h5 className="font-bold text-gray-800 text-lg leading-tight">{aviso.titulo}</h5>
                      <div className="flex items-center gap-1 mt-1 text-[#1632A6] font-bold text-[10px] uppercase tracking-wider">
                        <MapPin size={10} />
                        {aviso.fraccionamiento || 'General'}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-row sm:flex-col items-center sm:items-end gap-3 w-full sm:w-auto justify-between sm:justify-start">
                    <span className="text-xs font-bold text-gray-500 bg-white/60 px-4 py-1.5 rounded-full border border-black/5 whitespace-nowrap shadow-sm">
                      {aviso.fecha}
                    </span>
                    
                    <div className="flex gap-2 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleOpenEdit(aviso)}
                        className="p-2.5 bg-emerald-400 text-white rounded-full hover:bg-emerald-500 shadow-md transition-colors"
                      >
                        <Edit size={14} />
                      </button>
                      <button 
                        onClick={() => handleOpenDelete(aviso)}
                        className="p-2.5 bg-rose-400 text-white rounded-full hover:bg-rose-500 shadow-md transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>

                <p className="text-gray-600 mt-6 leading-relaxed font-medium text-sm md:text-base">
                  {aviso.detalle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Renderizado de Modales con sus nuevas funciones vinculadas */}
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