import React, { useState, useEffect } from 'react'; // Se agregó useEffect
import { X, ClipboardList, Save } from 'lucide-react';
import { CONCEPTOS_DATA, LOTES_DATA, USUARIOS_DATA, STATUS_DATA, FRACCIONAMIENTOS_DATA } from '../../data/mockData';

const CargoFormModal = ({ isOpen, onClose, onSave, mode = 'add', initialData }) => {
    if (!isOpen) return null;

    const isEdit = mode === 'edit';

    const [form, setForm] = useState({
        id_conceptoPago:    '',
        id_lote:            '',
        id_usuario:         '',
        monto:              '',
        monto_recargo:      0,
        fecha_emision:      '',
        fecha_vencimiento:  '',
        id_status:          '',
        id_fraccionamiento: '',
    });

    // Sincronizar el estado al abrir el modal o cambiar los datos iniciales
    useEffect(() => {
        if (isOpen) {
            setForm({
                id_conceptoPago:    initialData?.id_conceptoPago    || '',
                id_lote:            initialData?.id_lote            || '',
                id_usuario:         initialData?.id_usuario         || '',
                monto:              initialData?.monto              || '',
                monto_recargo:      initialData?.monto_recargo      || 0,
                fecha_emision:      initialData?.fecha_emision      || '',
                fecha_vencimiento:  initialData?.fecha_vencimiento  || '',
                id_status:          initialData?.id_status          || '',
                id_fraccionamiento: initialData?.id_fraccionamiento || '',
            });
        }
    }, [isOpen, initialData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const inputClass = "w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1";
    const labelClass = "text-xs font-bold text-gray-400 uppercase ml-2";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="bg-white rounded-[2rem] p-8 relative w-[95%] max-w-lg shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto">

                <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition text-gray-400">
                    <X size={20} />
                </button>

                <div className="flex flex-col gap-6">

                    <div className="flex items-center gap-3">
                        <div className="bg-[#1632A6] text-white p-2 rounded-xl">
                            <ClipboardList size={20} />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-800 tracking-tight uppercase">
                            {isEdit ? 'Editar Cargo' : 'Nuevo Cargo'}
                        </h3>
                    </div>

                    <div className="space-y-4">

                        {/* Concepto */}
                        <div>
                            <label className={labelClass}>Concepto de pago</label>
                            <select name="id_conceptoPago" value={form.id_conceptoPago} onChange={handleChange} className={`${inputClass} cursor-pointer`}>
                                <option value="">Seleccionar concepto...</option>
                                {CONCEPTOS_DATA.map(c => (
                                    <option key={c.id} value={c.id}>{c.nombre}</option>
                                ))}
                            </select>
                        </div>

                        {/* Lote y Usuario */}
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className={labelClass}>Lote</label>
                                <select name="id_lote" value={form.id_lote} onChange={handleChange} className={`${inputClass} cursor-pointer`}>
                                    <option value="">Seleccionar lote...</option>
                                    {LOTES_DATA.map(l => (
                                        <option key={l.id} value={l.id}>{l.lote}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex-1">
                                <label className={labelClass}>Usuario</label>
                                <select name="id_usuario" value={form.id_usuario} onChange={handleChange} className={`${inputClass} cursor-pointer`}>
                                    <option value="">Seleccionar usuario...</option>
                                    {USUARIOS_DATA.map(u => (
                                        <option key={u.id} value={u.id}>{u.nombre} {u.apellido_paterno}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Monto y Recargo */}
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className={labelClass}>Monto</label>
                                <input type="number" name="monto" value={form.monto} onChange={handleChange} className={inputClass} placeholder="$0.00" min={0} />
                            </div>
                            <div className="flex-1">
                                <label className={labelClass}>Monto recargo</label>
                                <input type="number" name="monto_recargo" value={form.monto_recargo} onChange={handleChange} className={inputClass} placeholder="$0.00" min={0} />
                            </div>
                        </div>

                        {/* Fecha emisión y vencimiento */}
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className={labelClass}>Fecha emisión</label>
                                <input type="date" name="fecha_emision" value={form.fecha_emision} onChange={handleChange} className={inputClass} />
                            </div>
                            <div className="flex-1">
                                <label className={labelClass}>Fecha vencimiento</label>
                                <input type="date" name="fecha_vencimiento" value={form.fecha_vencimiento} onChange={handleChange} className={inputClass} />
                            </div>
                        </div>

                        {/* Status y Fraccionamiento */}
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className={labelClass}>Status</label>
                                <select name="id_status" value={form.id_status} onChange={handleChange} className={`${inputClass} cursor-pointer`}>
                                    <option value="">Seleccionar status...</option>
                                    {STATUS_DATA.map(s => (
                                        <option key={s.id} value={s.id}>{s.nombre}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex-1">
                                <label className={labelClass}>Fraccionamiento</label>
                                <select name="id_fraccionamiento" value={form.id_fraccionamiento} onChange={handleChange} className={`${inputClass} cursor-pointer`}>
                                    <option value="">Seleccionar...</option>
                                    {FRACCIONAMIENTOS_DATA.map(f => (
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
                        {isEdit ? 'Actualizar Cargo' : 'Registrar Cargo'} <Save size={18} />
                    </button>

                </div>
            </div>
        </div>
    );
};

export default CargoFormModal;