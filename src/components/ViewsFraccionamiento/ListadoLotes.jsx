import React, { useState } from 'react';
import { LOTES_DATA } from '../../data/mockData';
import { Home, Search, Plus } from 'lucide-react';
import LoteFormModal from './LoteFormModal';
import ConfirmDeleteModal from '../ViewsAdministracion/ConfirmDeleteModal';

const ListadoLotes = () => {
  const [lotes, setLotes] = useState(LOTES_DATA);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedLote, setSelectedLote] = useState(null);
  const [modalMode, setModalMode] = useState('add');

  const getStatusStyles = (status) => {
    switch (status) {
      case 'Habitada':
        return 'bg-green-100 text-green-600';
      case 'Disponible':
        return 'bg-blue-100 text-blue-600';
      case 'En mantenimiento':
        return 'bg-orange-100 text-orange-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const handleOpenEdit = (lote) => {
    setModalMode('edit');
    setSelectedLote(lote);
    setIsFormOpen(true);
  };

  const handleOpenDelete = (lote) => {
    setSelectedLote(lote);
    setIsDeleteOpen(true);
  };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen">

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-gray-800 tracking-tight uppercase">
          Lotes / Viviendas
        </h2>

        <button 
          onClick={() => { setModalMode('add'); setSelectedLote(null); setIsFormOpen(true); }}
          className="flex items-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-8 py-3 rounded-full font-semibold transition-all shadow-lg"
        >
          Agregar Lote <Plus size={18} />
        </button>
      </div>

      <div className="bg-white rounded-[2rem] p-8 md:p-10 shadow-xl border border-gray-100">

        <div className="overflow-x-auto">
          {/* Añadimos min-w-[800px] para que las columnas mantengan su forma en pantallas chicas */}
          <table className="w-full border-separate border-spacing-y-4 text-center min-w-[800px]">

            <thead>
              <tr className="text-gray-500 text-sm">
                {/* Añadimos px-6 y whitespace-nowrap para espaciado homogéneo */}
                <th className="py-3 px-6 bg-gray-50 rounded-xl font-semibold text-left pl-6 whitespace-nowrap">
                  Ubicación (Mza/Lt)
                </th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl font-semibold whitespace-nowrap">
                  Fraccionamiento
                </th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl font-semibold whitespace-nowrap">
                  Estatus
                </th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl font-semibold rounded-r-xl whitespace-nowrap">
                  Opciones
                </th>
              </tr>
            </thead>

            <tbody>
              {lotes.map((lote) => (
                <tr key={lote.id} className="bg-gray-50">

                  {/* px-6 y whitespace-nowrap aplicados para mantener el texto en una línea */}
                  <td className="py-5 px-6 font-semibold text-gray-700 text-left pl-6 rounded-l-2xl whitespace-nowrap">
                    Mza {lote.manzana} Lote {lote.lote}
                  </td>

                  <td className="py-5 px-6 font-medium text-gray-600 whitespace-nowrap">
                    {lote.fraccionamiento}
                  </td>

                  <td className="py-5 px-6 whitespace-nowrap">
                    {/* El span también lleva whitespace-nowrap para estados largos */}
                    <span
                      className={`px-6 py-2 rounded-full font-medium whitespace-nowrap ${getStatusStyles(
                        lote.estatus
                      )}`}
                    >
                      {lote.estatus}
                    </span>
                  </td>

                  <td className="py-5 px-6 rounded-r-2xl whitespace-nowrap">
                    <div className="flex justify-center gap-3">
                      <button 
                        onClick={() => handleOpenEdit(lote)}
                        className="bg-emerald-400 hover:bg-emerald-500 text-white px-5 py-2 rounded-full text-sm font-semibold transition-all"
                      >
                        Editar
                      </button>
                      <button 
                        onClick={() => handleOpenDelete(lote)}
                        className="bg-rose-400 hover:bg-rose-500 text-white px-5 py-2 rounded-full text-sm font-semibold transition-all"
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

        <div className="flex justify-center items-center mt-10 gap-3 font-semibold text-gray-500">
          <button className="w-10 h-10 flex items-center justify-center bg-green-500 text-white rounded-xl shadow-md">
            1
          </button>
          <button className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors">
            2
          </button>
          <button className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors">
            3
          </button>
          <span>...</span>
          <button className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors">
            68
          </button>
        </div>

      </div>

      <LoteFormModal 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        mode={modalMode}
        initialData={selectedLote}
      />

      <ConfirmDeleteModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        userName={`Lote ${selectedLote?.lote} de la Mza ${selectedLote?.manzana}`}
      />
    </div>
  );
};

export default ListadoLotes;