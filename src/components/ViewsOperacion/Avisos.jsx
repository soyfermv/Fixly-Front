import React, { useState } from 'react';
import { AVISOS_DATA } from '../../data/mockData';
import { Bell, Search, Info, Edit, Trash2 } from 'lucide-react';
import AvisoFormModal from './AvisoFormModal';
import ConfirmDeleteModal from '../ViewsAdministracion/ConfirmDeleteModal';

const Avisos = () => {
  const [avisos] = useState(AVISOS_DATA);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedAviso, setSelectedAviso] = useState(null);
  const [modalMode, setModalMode] = useState('add');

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
    <div className="w-full p-4 md:p-6 bg-gray-50 min-h-screen font-sans">
      {/* Header Responsivo */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-gray-800 tracking-tight uppercase">AVISOS</h2>
        <button 
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-8 py-3 rounded-full font-semibold transition-all shadow-lg w-full md:w-auto"
        >
          <span className="whitespace-nowrap">Agregar aviso</span> <Bell size={18} fill="currentColor" />
        </button>
      </div>

      {/* Card Principal */}
      <div className="bg-white rounded-[2.5rem] p-6 md:p-10 shadow-xl border border-gray-100 min-h-[500px]">
        {/* Filtros con espaciado consistente */}
        <div className="flex flex-col md:flex-row gap-4 mb-10">
          <select className="bg-gray-100 border-none text-gray-600 py-3 px-6 rounded-2xl outline-none w-full md:w-48 font-medium cursor-pointer text-sm">
            <option>Todos los avisos</option>
          </select>
          <div className="relative flex-grow">
            <input 
              type="text" 
              className="w-full bg-gray-100 border-none py-3 pl-12 pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400 text-sm" 
              placeholder="Buscar aviso por título o contenido..." 
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          </div>
        </div>

        {/* Grid de Avisos - Homogéneo */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {avisos.map(aviso => (
            <div key={aviso.id} className="group relative">
              {/* Padding px-6 py-6 para espaciado interno constante */}
              <div className={`p-6 md:p-8 rounded-[1.5rem] h-full shadow-sm border border-black/5 transition-transform hover:scale-[1.01] ${aviso.color || 'bg-blue-50'}`}>
                
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                  <div className="flex items-start gap-3">
                    <div className="bg-[#1d3557] text-white p-1.5 rounded-full flex-shrink-0 mt-1">
                      <Info size={14} />
                    </div>
                    {/* El título usa font-bold y color fuerte para claridad en Mérida */}
                    <h5 className="font-bold text-gray-800 text-lg leading-tight">{aviso.titulo}</h5>
                  </div>

                  <div className="flex flex-row sm:flex-col items-center sm:items-end gap-3 w-full sm:w-auto justify-between sm:justify-start">
                    {/* whitespace-nowrap para que la fecha nunca se rompa */}
                    <span className="text-xs font-bold text-gray-500 bg-white/60 px-4 py-1.5 rounded-full border border-black/5 whitespace-nowrap shadow-sm">
                      {aviso.fecha}
                    </span>
                    
                    {/* Acciones - Visibles en móvil, hover en desktop */}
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

                {/* Detalle con interlineado relajado para lectura fácil */}
                <p className="text-gray-600 mt-6 leading-relaxed font-medium text-sm md:text-base">
                  {aviso.detalle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Renderizado de Modales */}
      <AvisoFormModal 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        mode={modalMode}
        initialData={selectedAviso}
        onSave={() => setIsFormOpen(false)}
      />

      <ConfirmDeleteModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        userName={selectedAviso?.titulo}
        onConfirm={() => setIsDeleteOpen(false)}
      />
    </div>
  );
};

export default Avisos;