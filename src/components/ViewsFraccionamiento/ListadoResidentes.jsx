import React, { useState } from 'react';
import { RESIDENTES_DATA } from '../../data/mockData';
import { UserPlus, Search } from 'lucide-react';
import ResidenteFormModal from './ResidenteFormModal';
import ConfirmDeleteModal from '../ViewsAdministracion/ConfirmDeleteModal';

const ListadoResidentes = () => {
  const [residentes, setResidentes] = useState(RESIDENTES_DATA);
  const [modalMode, setModalMode] = useState('add');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedResidente, setSelectedResidente] = useState(null);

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
    setIsDeleteOpen(true);
  };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen font-sans">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-gray-800 tracking-tight uppercase">
          Residentes
        </h2>

        <button 
          onClick={handleOpenAdd}
          className="flex items-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-all shadow-lg text-sm md:text-base"
        >
          Agregar residente <UserPlus size={18} />
        </button>
      </div>

      <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100">
        <div className="flex flex-col md:flex-row items-center gap-4 mb-6 md:mb-10">
          <select className="bg-gray-100 text-gray-600 py-2 md:py-3 px-4 md:px-6 rounded-2xl outline-none w-full md:w-40 font-medium cursor-pointer text-sm md:text-base">
            <option>Todos</option>
            <option>Palmeras</option>
            <option>Villareal</option>
          </select>

          <div className="relative flex-grow w-full md:w-auto">
            <input
              type="text"
              className="w-full bg-gray-100 py-2 md:py-3 pl-10 pr-4 md:pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400 text-sm md:text-base"
              placeholder="Buscar por nombre o vivienda..."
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

        <div className="overflow-x-auto scrollbar-hide">
          {/* Añadimos min-w-[900px] para asegurar espacio a las 5 columnas */}
          <table className="w-full border-separate border-spacing-y-3 text-center min-w-[900px]">
            <thead>
              <tr className="text-gray-600 text-xs md:text-sm font-bold">
                {/* Aplicamos px-6 y whitespace-nowrap para homogeneidad */}
                <th className="py-2 md:py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Nombre</th>
                <th className="py-2 md:py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Fraccionamiento</th>
                <th className="py-2 md:py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Vivienda</th>
                <th className="py-2 md:py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Celular</th>
                <th className="py-2 md:py-3 px-6 bg-gray-50 rounded-xl whitespace-nowrap">Opciones</th>
              </tr>
            </thead>
            <tbody>
              {residentes.map((res) => (
                <tr key={res.id} className="bg-gray-50 group">
                  {/* Espaciado px-6 y prohibición de salto de línea */}
                  <td className="py-2 md:py-5 px-6 font-semibold text-gray-700 whitespace-nowrap rounded-l-2xl">
                    {res.nombre}
                  </td>
                  <td className="py-2 md:py-5 px-6 font-medium text-gray-600 whitespace-nowrap">
                    {res.fraccionamiento}
                  </td>
                  <td className="py-2 md:py-5 px-6 font-medium text-gray-600 whitespace-nowrap">
                    {res.vivienda}
                  </td>
                  <td className="py-2 md:py-5 px-6 font-medium text-gray-700 whitespace-nowrap">
                    {res.celular}
                  </td>
                  <td className="py-2 md:py-5 px-6 whitespace-nowrap rounded-r-2xl">
                    <div className="flex flex-col sm:flex-row justify-center gap-2 sm:gap-3">
                      <button 
                        onClick={() => handleOpenEdit(res)}
                        className="bg-emerald-400 hover:bg-emerald-500 text-white px-4 md:px-6 py-1 md:py-2 rounded-full text-xs md:text-sm font-semibold shadow-sm transition-all"
                      >
                        Editar
                      </button>
                      <button 
                        onClick={() => handleOpenDelete(res)}
                        className="bg-rose-400 hover:bg-rose-500 text-white px-4 md:px-6 py-1 md:py-2 rounded-full text-xs md:text-sm font-semibold shadow-sm transition-all"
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
          <button className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center bg-green-500 text-white rounded-xl shadow-md">1</button>
          <button className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors">2</button>
          <span>...</span>
          <button className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors">68</button>
        </div>
      </div>

      <ResidenteFormModal 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        mode={modalMode}
        initialData={selectedResidente}
        onSave={() => setIsFormOpen(false)}
      />

      <ConfirmDeleteModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        userName={selectedResidente?.nombre}
        onConfirm={() => setIsDeleteOpen(false)}
      />
    </div>
  );
};

export default ListadoResidentes;