import React, { useState, useEffect } from 'react';
import { X, ClipboardList, Save, Loader2 } from 'lucide-react';
// 🚀 Rescatado de V2: Agregado getFraccionamiento
import { getConceptosPago, getLotes, getUsuarios, getFraccionamiento } from '../../services/authServiceTemp';

const CargoFormModal = ({ isOpen, onClose, onSave, mode = 'add', initialData }) => {
    const isEdit = mode === 'edit';
    const [conceptos, setConceptos] = useState([]);
    const [lotes, setLotes] = useState([]);
    const [usuarios, setUsuarios] = useState([]);
    const [fraccionamientos, setFraccionamientos] = useState([]); // 🚀 Rescatado de V2
    const [loadingData, setLoadingData] = useState(false);

    const [form, setForm] = useState({
        id_concepto_pago: '',
        id_lote: '',
        id_usuario: '',
        monto: '',
        monto_recargo: 0,
        fecha_emision: new Date().toISOString().split('T')[0],
        fecha_vencimiento: '',
        estatus: 'pendiente',
        id_fraccionamiento: '', // 🚀 Rescatado de V2
    });

    // 🚀 Ayudante de V2 para que los inputs tipo date no fallen
    const formatDateForInput = (fecha) => {
        if (!fecha) return '';
        return fecha.split('T')[0];
    };

    useEffect(() => {
        if (isOpen) {
            fetchData();
            if (isEdit && initialData) {
                // 🚀 Fusionado: Mantenemos datos de V1 pero formateamos fechas como en V2
                setForm({
                    ...initialData,
                    fecha_emision: formatDateForInput(initialData.fecha_emision),
                    fecha_vencimiento: formatDateForInput(initialData.fecha_vencimiento),
                });
            }
        }
    }, [isOpen, initialData, mode]);

    const fetchData = async () => {
        setLoadingData(true);
        try {
            const [resCon, resLot, resUsr, resFrac] = await Promise.all([
                getConceptosPago(),
                getLotes(),
                getUsuarios(),
                getFraccionamiento() // 🚀 Rescatado de V2
            ]);
            
            // Usamos la validación robusta de V2 por si la API viene anidada
            setConceptos(resCon.data?.data || resCon.data || []);
            setLotes(resLot.data?.data || resLot.data || []);
            setUsuarios(resUsr.data?.data || resUsr.data || []);
            setFraccionamientos(Array.isArray(resFrac.data) ? resFrac.data : [resFrac.data]);
        } catch (error) {
            console.error("Error al cargar datos:", error);
        } finally {
            setLoadingData(false);
        }
    };

    // --- 🚀 LÓGICA DE AUTO-LLENADO (Mantenida de V1 por eficiencia) ---

    const handleLoteChange = (e) => {
        const loteId = e.target.value;
        const loteSeleccionado = lotes.find(l => l.id === parseInt(loteId));
        setForm(prev => ({
            ...prev,
            id_lote: loteId,
            id_usuario: loteSeleccionado?.id_usuario || prev.id_usuario 
        }));
    };

    const handleConceptoChange = (e) => {
        const conceptoId = e.target.value;
        const concepto = conceptos.find(c => c.id === parseInt(conceptoId));
        
        if (concepto) {
            const hoy = new Date();
            const vencimiento = new Date(hoy.getFullYear(), hoy.getMonth(), concepto.dia_cobro + concepto.dias_gracia);
            
            setForm(prev => ({
                ...prev,
                id_concepto_pago: conceptoId,
                monto: concepto.monto_base,
                monto_recargo: concepto.recargo,
                fecha_vencimiento: vencimiento.toISOString().split('T')[0]
            }));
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

                    {loadingData ? (
                        <div className="flex flex-col items-center py-10"><Loader2 className="animate-spin text-blue-600" size={32} /></div>
                    ) : (
                        <div className="space-y-4">
                            {/* Concepto - 🚀 Inyectado de V2: Reconocimiento de cargos por reporte */}
                            <div>
                                <label className={labelClass}>Concepto de pago</label>
                                {isEdit && !initialData?.id_concepto_pago ? (
                                    <div className={`${inputClass} bg-purple-50 border-purple-200 text-purple-600 flex items-center gap-2`}>
                                        <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
                                        Comisión por reporte
                                    </div>
                                ) : (
                                    <select name="id_concepto_pago" value={form.id_concepto_pago} onChange={handleConceptoChange} className={inputClass}>
                                        <option value="">Seleccionar concepto...</option>
                                        {conceptos.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                                    </select>
                                )}
                            </div>

                            <div className="flex gap-4">
                                <div className="flex-1">
                                    <label className={labelClass}>Lote</label>
                                    <select name="id_lote" value={form.id_lote} onChange={handleLoteChange} className={inputClass}>
                                        <option value="">Seleccionar lote...</option>
                                        {lotes.map(l => (
                                            <option key={l.id} value={l.id}>
                                                {`Lote ${l.numero || l.lote}${l.letra ? `-${l.letra}` : ''}`}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex-1">
                                    <label className={labelClass}>Usuario (Residente)</label>
                                    <select name="id_usuario" value={form.id_usuario} onChange={handleChange} className={inputClass}>
                                        <option value="">Seleccionar residente...</option>
                                        {usuarios.map(u => <option key={u.id} value={u.id}>{u.nombre} {u.apellido_paterno}</option>)}
                                    </select>
                                </div>
                            </div>
                        </div>

                            <div className="flex gap-4">
                                <div className="flex-1">
                                    <label className={labelClass}>Monto</label>
                                    <input type="number" name="monto" value={form.monto} onChange={handleChange} className={`${inputClass} font-bold text-blue-700 bg-blue-50`} />
                                </div>
                                <div className="flex-1">
                                    <label className={labelClass}>Recargo Sugerido</label>
                                    <input type="number" name="monto_recargo" value={form.monto_recargo} onChange={handleChange} className={inputClass} />
                                </div>
                            </div>
                            <div className="flex-1">
                                <label className={labelClass}>Monto recargo</label>
                                <input type="number" name="monto_recargo" value={form.monto_recargo} onChange={handleChange} className={inputClass} />
                            </div>
                        </div>

                            <div className="flex gap-4">
                                <div className="flex-1">
                                    <label className={labelClass}>Fecha emisión</label>
                                    <input type="date" name="fecha_emision" value={form.fecha_emision} onChange={handleChange} className={inputClass} />
                                </div>
                                <div className="flex-1">
                                    <label className={labelClass}>Vencimiento</label>
                                    <input type="date" name="fecha_vencimiento" value={form.fecha_vencimiento} onChange={handleChange} className={`${inputClass} border-blue-200`} />
                                </div>
                            </div>

                            {/* 🚀 Inyectado de V2: Selección de Estatus y Fraccionamiento */}
                            <div className="flex gap-4">
                                <div className="flex-1">
                                    <label className={labelClass}>Estatus</label>
                                    <select name="estatus" value={form.estatus} onChange={handleChange} className={inputClass}>
                                        <option value="pendiente">Pendiente</option>
                                        <option value="pagado">Pagado</option>
                                        <option value="vencido">Vencido</option>
                                        <option value="cancelado">Cancelado</option>
                                    </select>
                                </div>
                                <div className="flex-1">
                                    <label className={labelClass}>Fraccionamiento</label>
                                    <select name="id_fraccionamiento" value={form.id_fraccionamiento} onChange={handleChange} className={inputClass}>
                                        <option value="">Seleccionar...</option>
                                        {fraccionamientos.map(f => <option key={f.id} value={f.id}>{f.nombre}</option>)}
                                    </select>
                                </div>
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