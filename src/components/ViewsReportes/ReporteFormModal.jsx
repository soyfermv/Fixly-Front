import React, { useState, useEffect } from "react"; // Se agregaron hooks
import { X, FilePlus, Save } from "lucide-react";

const ReporteFormModal = ({ isOpen, onClose, onSave, mode = "add", initialData }) => {
  if (!isOpen) return null;

  // 1. Estado local para capturar los campos del reporte
  const [form, setForm] = useState({
    concepto: "",
    fraccionamiento: "",
    lote: "",
    estatus: "Pendiente"
  });

  // 2. Sincronización del estado con los datos recibidos (edición o reset)
  useEffect(() => {
    if (isOpen) {
      setForm({
        concepto: initialData?.concepto || "",
        fraccionamiento: initialData?.fraccionamiento || "",
        lote: initialData?.lote || "",
        estatus: initialData?.estatus || "Pendiente"
      });
    }
  }, [isOpen, initialData]);

  // 3. Manejador de cambios genérico
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const isEdit = mode === "edit";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-[2rem] p-8 relative w-[95%] max-w-md shadow-2xl border border-gray-100">
        <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition text-gray-400">
          <X size={20} />
        </button>

        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="bg-[#1632A6] text-white p-2 rounded-xl">
              <FilePlus size={20} />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 tracking-tight uppercase">
              {isEdit ? "Editar Reporte" : "Nuevo Reporte"}
            </h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Concepto</label>
              <input 
                type="text" 
                name="concepto" // Importante para el handleChange
                value={form.concepto}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                placeholder="Ej. Falla eléctrica"
              />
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
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Ubicación (Lote)</label>
              <input 
                type="text" 
                name="lote"
                value={form.lote}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                placeholder="Ej. Lote 8-A"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Estatus Inicial</label>
              <select 
                name="estatus"
                value={form.estatus}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
              >
                <option value="Pendiente">Pendiente</option>
                <option value="En proceso">En proceso</option>
                <option value="Realizado">Realizado</option>
              </select>
            </div>
          </div>

          <button
            onClick={() => onSave(form)} // Ahora envía el objeto form al Listado
            className="w-full bg-[#1632A6] hover:bg-[#1e40af] text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
          >
            {isEdit ? "Actualizar Reporte" : "Guardar Reporte"} <Save size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReporteFormModal;