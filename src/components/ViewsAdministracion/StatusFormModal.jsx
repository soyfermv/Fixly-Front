import React, { useState, useEffect } from 'react';
import { X, Activity, Save, Loader2 } from 'lucide-react';

const StatusFormModal = ({ isOpen, onClose, onSave, mode = 'add', initialData }) => {
  if (!isOpen) return null;

  const [form, setForm] = useState({ estatus: '' });
  const [loading, setLoading] = useState(false); // ← estado loading

  useEffect(() => {
    if (isOpen) {
      setForm({ estatus: initialData?.estatus || '' });
      setLoading(false); // resetear al abrir
    }
  }, [isOpen, initialData]);

  const handleChange = (e) => {
    setForm({ estatus: e.target.value });
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await onSave(form); // espera a que el padre termine
    } finally {
      setLoading(false); // siempre apaga el loading
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-[2rem] p-8 relative w-[95%] max-w-md shadow-2xl border border-gray-100">
        <button onClick={onClose} disabled={loading} className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition text-gray-400">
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
                name="estatus"
                value={form.estatus}
                onChange={handleChange}
                disabled={loading}
                className="w-full bg-gray-50 border border-gray-200 py-4 px-6 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-bold mt-2 disabled:opacity-50"
                placeholder="Ej. Finalizado"
              />
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-[#1632A6] hover:bg-[#1e40af] disabled:opacity-60 disabled:cursor-not-allowed text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                {mode === 'edit' ? 'Actualizando...' : 'Guardando...'}
              </>
            ) : (
              <>
                {mode === 'edit' ? 'Actualizar Status' : 'Guardar Status'} <Save size={18} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default StatusFormModal;