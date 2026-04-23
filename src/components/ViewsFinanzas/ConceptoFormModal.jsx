import React, { useState, useEffect } from 'react';
import { X, FileText, Save } from 'lucide-react';
// 🚀 Inyectado de V2: Servicio para obtener fraccionamientos
import { getFraccionamiento } from '../../services/authServiceTemp';

const ConceptoFormModal = ({ isOpen, onClose, onSave, mode = 'add', initialData }) => {
    const isEdit = mode === 'edit';

    const [fraccionamientos, setFraccionamientos] = useState([]); // 🚀 Estado de V2
    const [form, setForm] = useState({
        nombre:             '',
        descripcion:        '',
        monto_base:         '',
        periodicidad:       'mensual',
        dia_cobro:          '',
        recargo:            '',
        dias_gracia:        '',
        id_fraccionamiento: '', // 🚀 Campo de V2
    });

    // 🚀 Efecto de V2: Cargar fraccionamientos al montar el componente
    useEffect(() => {
        const fetchFracc = async () => {
            try {
                const res = await getFraccionamiento();
                const data = Array.isArray(res.data) ? res.data : [res.data];
                setFraccionamientos(data);
            } catch (error) {
                console.error('Error cargando fraccionamientos:', error);
            }
        };
        fetchFracc();
    }, []);

    // Sincronizar el estado (Fusionado V1 + V2)
    useEffect(() => {
        if (isOpen) {
            setForm({
                nombre:             initialData?.nombre             || '',
                descripcion:        initialData?.descripcion        || '',
                monto_base:         initialData?.monto_base         || '',
                periodicidad:       initialData?.periodicidad       || 'mensual',
                dia_cobro:          initialData?.dia_cobro          || '',
                recargo:            initialData?.recargo            || '',
                dias_gracia:        initialData?.dias_gracia        || '',
                id_fraccionamiento: initialData?.id_fraccionamiento || '', // 🚀 Rescatado de V2
            });
        }
    }, [isOpen, initialData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const inputClass = "w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1";
    const labelClass = "text-xs font-bold text-gray-400 uppercase ml-2";

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="bg-white rounded-[2rem] p-8 relative w-[95%] max-w-lg shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto">

                <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition text-gray-400">
                    <X size={20} />
                </button>

                <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-3">
                        <div className="bg-[#1632A6] text-white p-2 rounded-xl">
                            <FileText size={20} />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-800 tracking-tight uppercase">
                            {isEdit ? 'Editar Concepto' : 'Nuevo Concepto'}
                        </h3>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className={labelClass}>Nombre del concepto</label>
                            <input
                                type="text"
                                name="nombre"
                                value={form.nombre}
                                onChange={handleChange}
                                className={inputClass}
                                placeholder="Ej. Mantenimiento Anual"
                            />
                        </div>

                        <div>
                            <label className={labelClass}>Descripción</label>
                            <textarea
                                name="descripcion"
                                value={form.descripcion}
                                onChange={handleChange}
                                rows={3}
                                className={`${inputClass} resize-none`}
                                placeholder="Ej. Cubre limpieza de áreas comunes..."
                            />
                        </div>

                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className={labelClass}>Monto base</label>
                                <input
                                    type="number"
                                    name="monto_base"
                                    value={form.monto_base}
                                    onChange={handleChange}
                                    className={inputClass}
                                    placeholder="$0.00"
                                />
                            </div>
                            <div className="flex-1">
                                <label className={labelClass}>Periodicidad</label>
                                <select
                                    name="periodicidad"
                                    value={form.periodicidad}
                                    onChange={handleChange}
                                    className={`${inputClass} cursor-pointer`}
                                >
                                    {/* 🚀 Opciones actualizadas de V2 para soporte del Job de automatización */}
                                    <option value="mensual">Mensual</option>
                                    <option value="bimestral">Bimestral</option>
                                    <option value="trimestral">Trimestral</option>
                                    <option value="semestral">Semestral</option>
                                    <option value="anual">Anual</option>
                                    <option value="unico">Pago único</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className={labelClass}>Día de cobro</label>
                                <input
                                    type="number"
                                    name="dia_cobro"
                                    value={form.dia_cobro}
                                    onChange={handleChange}
                                    className={inputClass}
                                    placeholder="Ej. 1"
                                    min={1}
                                    max={31}
                                />
                            </div>
                            <div className="flex-1">
                                <label className={labelClass}>Días de gracia</label>
                                <input
                                    type="number"
                                    name="dias_gracia"
                                    value={form.dias_gracia}
                                    onChange={handleChange}
                                    className={inputClass}
                                    placeholder="Ej. 5"
                                    min={0}
                                />
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className={labelClass}>Recargo (Monto fijo)</label>
                                <input
                                    type="number"
                                    name="recargo"
                                    value={form.recargo}
                                    onChange={handleChange}
                                    className={inputClass}
                                    placeholder="$0.00"
                                    min={0}
                                />
                            </div>
                            {/* 🚀 Inyectado de V2: Selector de Fraccionamiento */}
                            <div className="flex-1">
                                <label className={labelClass}>Fraccionamiento</label>
                                <select
                                    name="id_fraccionamiento"
                                    value={form.id_fraccionamiento}
                                    onChange={handleChange}
                                    className={`${inputClass} cursor-pointer`}
                                >
                                    <option value="">Seleccionar...</option>
                                    {fraccionamientos.map(f => (
                                        <option key={f.id} value={f.id}>{f.nombre}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={() => onSave(form)}
                        className="w-full bg-[#1632A6] hover:bg-[#1e40af] text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
                    >
                        {isEdit ? 'Actualizar Concepto' : 'Registrar Concepto'} <Save size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConceptoFormModal;