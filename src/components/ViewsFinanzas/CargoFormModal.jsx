import React, { useState, useEffect } from 'react';
import { X, ClipboardList, Save } from 'lucide-react';
import { getConceptosPago, getLotes, getUsuarios, getFraccionamiento } from '../../services/authServiceTemp';

const CargoFormModal = ({ isOpen, onClose, onSave, mode = 'add', initialData }) => {
    const isEdit = mode === 'edit';

    const [conceptos, setConceptos] = useState([]);
    const [lotes, setLotes] = useState([]);
    const [usuarios, setUsuarios] = useState([]);
    const [fraccionamientos, setFraccionamientos] = useState([]);

    const [form, setForm] = useState({
        id_concepto_pago:   '',
        id_lote:            '',
        id_usuario:         '',
        monto:              '',
        monto_recargo:      0,
        fecha_emision:      '',
        fecha_vencimiento:  '',
        estatus:            '',
        id_fraccionamiento: '',
    });

    // 👇 Formatea fechas para input type="date"
    const formatDateForInput = (fecha) => {
        if (!fecha) return '';
        return fecha.split('T')[0];
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [conceptosRes, lotesRes, usuariosRes, fraccRes] = await Promise.all([
                    getConceptosPago(),
                    getLotes(),
                    getUsuarios(),
                    getFraccionamiento(),
                ]);

                const conceptosData = Array.isArray(conceptosRes.data)
                    ? conceptosRes.data
                    : conceptosRes.data?.data || [];

                const lotesData = Array.isArray(lotesRes.data)
                    ? lotesRes.data
                    : lotesRes.data?.data || [];

                const usuariosData = Array.isArray(usuariosRes.data)
                    ? usuariosRes.data
                    : usuariosRes.data?.data || [];

                let fraccData = fraccRes.data;
                if (!Array.isArray(fraccData)) {
                    fraccData = [fraccData];
                }

                setConceptos(conceptosData);
                setLotes(lotesData);
                setUsuarios(usuariosData);
                setFraccionamientos(fraccData);

            } catch (error) {
                console.error('Error cargando datos:', error);
            }
        };

        fetchData();
    }, []);

    useEffect(() => {
        if (isEdit && initialData) {
            setForm({
                id_concepto_pago:   initialData.id_concepto_pago   || '',
                id_lote:            initialData.id_lote            || '',
                id_usuario:         initialData.id_usuario         || '',
                monto:              initialData.monto              || '',
                monto_recargo:      initialData.monto_recargo      || 0,
                fecha_emision:      formatDateForInput(initialData.fecha_emision),     // 👈 corregido
                fecha_vencimiento:  formatDateForInput(initialData.fecha_vencimiento), // 👈 corregido
                estatus:            initialData.estatus            || '',
                id_fraccionamiento: initialData.id_fraccionamiento || '',
            });
        } else {
            setForm({
                id_concepto_pago:   '',
                id_lote:            '',
                id_usuario:         '',
                monto:              '',
                monto_recargo:      0,
                fecha_emision:      '',
                fecha_vencimiento:  '',
                estatus:            '',
                id_fraccionamiento: '',
            });
        }
    }, [isEdit, initialData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = () => {
        onSave(form);
    };

    if (!isOpen) return null;

    const inputClass = "w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1";
    const labelClass = "text-xs font-bold text-gray-400 uppercase ml-2";

    const STATUS_OPTIONS = [
        { value: 'pagado',    label: 'Pagado'    },
        { value: 'pendiente', label: 'Por pagar' },
        { value: 'vencido',   label: 'Vencido'   },
    ];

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
                            {/* 👇 Si es cargo por reporte muestra un mensaje en lugar del select */}
                            {isEdit && !initialData?.id_concepto_pago ? (
                                <div className={`${inputClass} bg-purple-50 border-purple-200 text-purple-600`}>
                                     Comisión por reporte
                                </div>
                            ) : (
                                <select name="id_concepto_pago" value={form.id_concepto_pago} onChange={handleChange} className={`${inputClass} cursor-pointer`}>
                                    <option value="">Seleccionar concepto...</option>
                                    {conceptos.map(c => (
                                        <option key={c.id} value={c.id}>{c.nombre}</option>
                                    ))}
                                </select>
                            )}
                        </div>

                        {/* Lote y Usuario */}
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className={labelClass}>Lote</label>
                                <select name="id_lote" value={form.id_lote} onChange={handleChange} className={`${inputClass} cursor-pointer`}>
                                    <option value="">Seleccionar lote...</option>
                                    {lotes.map((l, index) => (
                                        <option key={l.id || index} value={l.id}>
                                            {l.numero || l.lote || `Lote ${index + 1}`}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex-1">
                                <label className={labelClass}>Usuario</label>
                                <select name="id_usuario" value={form.id_usuario} onChange={handleChange} className={`${inputClass} cursor-pointer`}>
                                    <option value="">Seleccionar usuario...</option>
                                    {usuarios.map(u => (
                                        <option key={u.id} value={u.id}>
                                            {u.nombre} {u.apellido_paterno}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Monto y Recargo */}
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className={labelClass}>Monto</label>
                                <input type="number" name="monto" value={form.monto} onChange={handleChange} className={inputClass} />
                            </div>
                            <div className="flex-1">
                                <label className={labelClass}>Monto recargo</label>
                                <input type="number" name="monto_recargo" value={form.monto_recargo} onChange={handleChange} className={inputClass} />
                            </div>
                        </div>

                        {/* Fechas */}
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
                                <select name="estatus" value={form.estatus} onChange={handleChange} className={`${inputClass} cursor-pointer`}>
                                    <option value="">Seleccionar status...</option>
                                    {STATUS_OPTIONS.map(s => (
                                        <option key={s.value} value={s.value}>{s.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex-1">
                                <label className={labelClass}>Fraccionamiento</label>
                                <select name="id_fraccionamiento" value={form.id_fraccionamiento} onChange={handleChange} className={`${inputClass} cursor-pointer`}>
                                    <option value="">Seleccionar...</option>
                                    {fraccionamientos.map(f => (
                                        <option key={f.id} value={f.id}>{f.nombre}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                    </div>

                    <button
                        onClick={handleSubmit}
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