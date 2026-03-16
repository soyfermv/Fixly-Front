import React from 'react';
import { X, Activity, Save } from 'lucide-react';

const StatusFormModal = ({ isOpen, onClose, onSave, mode = 'add', initialData }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-[2rem] p-8 relative w-[95%] max-w-md shadow-2xl border border-gray-100">
        <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition text-gray-400">
          <X size={20} />
        </button>

        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="bg-[#1632A6] text-white p-2 rounded-xl">
              <Activity size={20} />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 tracking-tight uppercase">
              {mode === 'edit' ? 'Editar Status' : 'Nuevo Status'}
            </h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2 tracking-widest">Nombre del Status</label>
              <input 
                type="text" 
                defaultValue={initialData?.estatus || ''}
                className="w-full bg-gray-50 border border-gray-200 py-4 px-6 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-bold mt-2"
                placeholder="Ej. Finalizado"
              />
            </div>
          </div>

          <button
            onClick={onSave}
            className="w-full bg-[#1632A6] hover:bg-[#1e40af] text-white py-4 rounded-2xl font-black uppercase tracking-widest transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
          >
            {mode === 'edit' ? 'Actualizar Status' : 'Guardar Status'} <Save size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default StatusFormModal;