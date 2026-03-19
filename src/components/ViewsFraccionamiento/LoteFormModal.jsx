import React, { useState, useEffect } from 'react'; // Se agregaron los hooks
import { X, Home, Save } from 'lucide-react';

const LoteFormModal = ({ isOpen, onClose, onSave, mode = 'add', initialData }) => { // Se agregó onSave
  if (!isOpen) return null;

  // 1. Estado local para capturar todos los campos del lote
  const [form, setForm] = useState({
    lote: '',
    fraccionamiento: '',
    propietario: '',
    estatus: 'Disponible'
  });

  // 2. Sincronizar el formulario con los datos iniciales al abrir o editar
  useEffect(() => {
    if (isOpen) {
      setForm({
        lote: initialData?.lote || '',
        fraccionamiento: initialData?.fraccionamiento || '',
        propietario: initialData?.propietario || '',
        estatus: initialData?.estatus || 'Disponible'
      });
    }
  }, [isOpen, initialData]);

  // 3. Manejador de cambios para inputs y selects
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-[2.5rem] p-8 relative w-[95%] max-w-md shadow-2xl border border-gray-100">
        <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition text-gray-400">
          <X size={20} />
        </button>

        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="bg-[#1632A6] text-white p-2 rounded-xl">
              <Home size={20} />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 tracking-tight uppercase">
              {mode === 'edit' ? 'Editar Lote' : 'Nuevo Lote'}
            </h3>
          </div>

          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="text-xs font-bold text-gray-400 uppercase ml-2">Lote</label>
                <input 
                  type="text" 
                  name="lote" // Importante para el handleChange
                  value={form.lote}
                  onChange={handleChange}
                  className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                  placeholder="Ej. 19-B"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Fraccionamiento</label>
              <select 
                name="fraccionamiento"
                value={form.fraccionamiento}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
              >
                <option value="">Seleccionar...</option>
                <option value="Palmeras">Palmeras</option>
                <option value="Villareal">Villareal</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Propietario</label>
              <input 
                type="text" 
                name="propietario"
                value={form.propietario}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                placeholder="Nombre del propietario o N/A"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Estatus de Vivienda</label>
              <div className="flex gap-2 mt-2">
                {['Habitada', 'Disponible', 'En mantenimiento'].map((status) => (
                  <label key={status} className="flex-1">
                    <input 
                      type="radio" 
                      name="estatus" 
                      className="hidden peer" 
                      checked={form.estatus === status} // Controlado por el estado
                      onChange={() => setForm(prev => ({ ...prev, estatus: status }))} // Actualización manual para radio
                    />
                    <div className="text-center py-2 rounded-xl border border-gray-200 text-gray-400 font-bold cursor-pointer peer-checked:bg-blue-50 peer-checked:border-[#1632A6] peer-checked:text-[#1632A6] transition-all text-[10px] uppercase">
                      {status}
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <button 
            onClick={() => onSave(form)} // Envía el objeto completo al Listado
            className="w-full bg-[#1632A6] hover:bg-[#1e40af] text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
          >
            {mode === 'edit' ? 'Actualizar Lote' : 'Guardar Lote'} <Save size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoteFormModal;