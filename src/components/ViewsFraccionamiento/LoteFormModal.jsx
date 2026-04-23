import React, { useState, useEffect, useMemo } from 'react';
import { X, Home, Save } from 'lucide-react';
import { getEstatusLote } from '../../services/authServiceTemp';

const LoteFormModal = ({ isOpen, onClose, onSave, mode = 'add', initialData }) => {
  const [form, setForm] = useState({
    numero:        '',
    manzana:       '',
    coordenadas:   null,
    id_statuslote: '',
    tiene_adeudo:  false,
    activo:        false,
  });

  const [estatusLote, setEstatusLote] = useState([]);

  // Cargar estatus una sola vez
  useEffect(() => {
    getEstatusLote().then(res => setEstatusLote(res.data)).catch(console.error);
  }, []);

  // Actualizar formulario cuando se abra el modal o cambie initialData
  useEffect(() => {
    if (isOpen) {
      setForm({
        numero:        initialData?.numero        || '',
        manzana:       initialData?.manzana       || '',
        coordenadas:   null,
        id_statuslote: initialData?.id_statuslote || '',
        tiene_adeudo:  initialData?.tiene_adeudo  ?? false,
        activo:        initialData?.activo        ?? false,
      });
    }
  }, [isOpen, initialData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const isEdit = mode === 'edit';

  // Memorizar la lista de radios para evitar renders pesados
  const estatusRadios = useMemo(() => (
    estatusLote.map(status => (
      <label key={status.id} className="flex-1 min-w-[100px]">
        <input
          type="radio"
          name="id_statuslote"
          className="hidden peer"
          checked={form.id_statuslote === status.id || form.id_statuslote === String(status.id)}
          onChange={() => setForm(prev => ({ ...prev, id_statuslote: status.id }))}
        />
        <div className="text-center py-2 rounded-xl border border-gray-200 text-gray-400 font-bold cursor-pointer peer-checked:bg-blue-50 peer-checked:border-[#1632A6] peer-checked:text-[#1632A6] transition-all text-[10px] uppercase">
          {status.nombre}
        </div>
      </label>
    ))
  ), [estatusLote, form.id_statuslote]);

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm transition-opacity ${isOpen ? 'block' : 'hidden'}`}>
      <div className="bg-white rounded-[2.5rem] p-8 relative w-[95%] max-w-md shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto">

        <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition text-gray-400">
          <X size={20} />
        </button>

        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="bg-[#1632A6] text-white p-2 rounded-xl">
              <Home size={20} />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 tracking-tight uppercase">
              {isEdit ? 'Editar Lote' : 'Nuevo Lote'}
            </h3>
          </div>

          <div className="space-y-4">

            <div className="flex gap-4">
              <div className="flex-1">
                <label className="text-xs font-bold text-gray-400 uppercase ml-2">Manzana</label>
                <input
                  type="text"
                  name="manzana"
                  value={form.manzana}
                  onChange={handleChange}
                  className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                  placeholder="Ej. A"
                />
              </div>
              <div className="flex-1">
                <label className="text-xs font-bold text-gray-400 uppercase ml-2">Número</label>
                <input
                  type="text"
                  name="numero"
                  value={form.numero}
                  onChange={handleChange}
                  className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                  placeholder="Ej. 12"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Estatus</label>
              <div className="flex gap-2 mt-2 flex-wrap">
                {estatusRadios}
              </div>
            </div>

            <div className="flex gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="tiene_adeudo"
                  checked={form.tiene_adeudo}
                  onChange={handleChange}
                  className="w-4 h-4 accent-[#1632A6]"
                />
                <span className="text-sm font-medium text-gray-600">Tiene adeudo</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="activo"
                  checked={form.activo}
                  onChange={handleChange}
                  className="w-4 h-4 accent-[#1632A6]"
                />
                <span className="text-sm font-medium text-gray-600">Activo</span>
              </label>
            </div>

          </div>

          <button
            onClick={() => onSave(form)}
            className="w-full bg-[#1632A6] hover:bg-[#1e40af] text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
          >
            {isEdit ? 'Actualizar Lote' : 'Guardar Lote'} <Save size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoteFormModal;