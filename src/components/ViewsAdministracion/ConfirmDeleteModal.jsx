import React from 'react';
import { AlertTriangle, Trash2, Loader2 } from 'lucide-react';
import AsyncButton from '../AsyncButton';

const ConfirmDeleteModal = ({ isOpen, onClose, onConfirm, userName, error, loading = false }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-[2rem] p-8 relative w-[90%] max-w-sm shadow-2xl text-center">
        <div className="bg-red-50 text-red-500 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertTriangle size={32} />
        </div>

        <h3 className="text-xl font-bold text-gray-800 mb-2 underline decoration-red-200 decoration-4">¿Estás seguro?</h3>
        <p className="text-gray-500 text-sm mb-8">
          Estás a punto de eliminar a <span className="font-bold text-gray-700">{userName}</span>. Esta acción no se puede deshacer.
        </p>

        {error && <p role="alert" className="mb-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 py-3 rounded-2xl font-bold transition-all"
          >
            Cancelar
          </button>
          <AsyncButton loadingLabel="Eliminando..."
            onClick={onConfirm}
            disabled={loading}
            aria-busy={loading}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white py-3 rounded-2xl font-bold transition-all shadow-md flex items-center justify-center gap-2"
          >
            {loading ? <>Eliminando… <Loader2 size={18} className="animate-spin" /></> : <>Eliminar <Trash2 size={18} /></>}
          </AsyncButton>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDeleteModal;
