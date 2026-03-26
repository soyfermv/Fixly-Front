import React, { useState, useEffect } from 'react';
import { X, ClipboardList, Save, Loader2 } from 'lucide-react';
import { getConceptosPago, getLotes, getUsuarios } from '../../services/authServiceTemp';

const CargoFormModal = ({ isOpen, onClose, onSave, mode = 'add', initialData }) => {
    const [conceptos, setConceptos] = useState([]);
    const [lotes, setLotes] = useState([]);
    const [usuarios, setUsuarios] = useState([]);
    const [loadingData, setLoadingData] = useState(false);

    const [form, setForm] = useState({
        id_concepto_pago: '',
        id_lote: '',
        id_usuario: '',
        monto: '',
        monto_recargo: 0,
        fecha_emision: new Date().toISOString().split('T')[0], // Hoy
        fecha_vencimiento: '',
        estatus: 'pendiente',
    });

    useEffect(() => {
        if (isOpen) {
            fetchData();
            if (mode === 'edit' && initialData) {
                setForm({ ...initialData });
            }
        }
    }, [isOpen, initialData, mode]);

    const fetchData = async () => {
        setLoadingData(true);
        try {
            const [resCon, resLot, resUsr] = await Promise.all([
                getConceptosPago(),
                getLotes(),
                getUsuarios()
            ]);
            setConceptos(resCon.data);
            setLotes(resLot.data);
            setUsuarios(resUsr.data);
        } catch (error) {
            console.error("Error al cargar datos:", error);
        } finally {
            setLoadingData(false);
        }
    };

    // --- LÓGICA DE AUTO-LLENADO ---

    const handleLoteChange = (e) => {
        const loteId = e.target.value;
        const loteSeleccionado = lotes.find(l => l.id === parseInt(loteId));
        
        setForm(prev => ({
            ...prev,
            id_lote: loteId,
            // Si el lote tiene un usuario asignado en la BD, lo ponemos en el form
            id_usuario: loteSeleccionado?.id_usuario || prev.id_usuario 
        }));
    };

    const handleConceptoChange = (e) => {
        const conceptoId = e.target.value;
        const concepto = conceptos.find(c => c.id === parseInt(conceptoId));
        
        if (concepto) {
            // Calculamos fecha de vencimiento sugerida: Mes actual + día de cobro + días de gracia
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
            setForm(prev => ({ ...prev, id_concepto_pago: '' }));
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    if (!isOpen) return null;

    const inputClass = "w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1";
    const labelClass = "text-xs font-bold text-gray-400 uppercase ml-2";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm text-left">
            <div className="bg-white rounded-[2rem] p-8 relative w-[95%] max-w-lg shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto">
                <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition text-gray-400">
                    <X size={20} />
                </button>

                <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-3">
                        <div className="bg-[#1632A6] text-white p-2 rounded-xl"><ClipboardList size={20} /></div>
                        <h3 className="text-2xl font-bold text-gray-800 tracking-tight uppercase">
                            {mode === 'edit' ? 'Editar Cargo' : 'Nuevo Cargo'}
                        </h3>
                    </div>

                    {loadingData ? (
                        <div className="flex flex-col items-center py-10"><Loader2 className="animate-spin text-blue-600" size={32} /></div>
                    ) : (
                        <div className="space-y-4">
                            {/* Concepto */}
                            <div>
                                <label className={labelClass}>Concepto de pago</label>
                                <select name="id_concepto_pago" value={form.id_concepto_pago} onChange={handleConceptoChange} className={inputClass}>
                                    <option value="">Seleccionar concepto...</option>
                                    {conceptos.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                                </select>
                            </div>

                            <div className="flex gap-4">
                            <div className="flex-1">
                                <label className={labelClass}>Lote</label>
                                <select 
                                    name="id_lote" 
                                    value={form.id_lote} 
                                    onChange={handleLoteChange} 
                                    className={inputClass}
                                >
                                    <option value="">Seleccionar lote...</option>
                                    {lotes.map(l => (
                                        <option key={l.id} value={l.id}>
                                            {/* Ajusta estos campos según los nombres reales en tu tabla 'lotes' */}
                                            {`Lote ${l.numero}${l.letra ? `-${l.letra}` : ''} ${l.manzana ? `(Mza. ${l.manzana})` : ''}`}
                                        </option>
                                    ))}
                                </select>
                            </div>
                                {/* Usuario sincronizado con el lote */}
                                <div className="flex-1">
                                    <label className={labelClass}>Usuario (Residente)</label>
                                    <select name="id_usuario" value={form.id_usuario} onChange={handleChange} className={inputClass}>
                                        <option value="">Seleccionar residente...</option>
                                        {usuarios.map(u => <option key={u.id} value={u.id}>{u.nombre} {u.apellido_paterno}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="flex-1">
                                    <label className={labelClass}>Monto Sugerido</label>
                                    <input type="number" name="monto" value={form.monto} onChange={handleChange} className={`${inputClass} font-bold text-blue-700 bg-blue-50`} />
                                </div>
                                <div className="flex-1">
                                    <label className={labelClass}>Recargo Sugerido</label>
                                    <input type="number" name="monto_recargo" value={form.monto_recargo} onChange={handleChange} className={inputClass} />
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="flex-1">
                                    <label className={labelClass}>Fecha emisión</label>
                                    <input type="date" name="fecha_emision" value={form.fecha_emision} onChange={handleChange} className={inputClass} />
                                </div>
                                <div className="flex-1">
                                    <label className={labelClass}>Vencimiento calculado</label>
                                    <input type="date" name="fecha_vencimiento" value={form.fecha_vencimiento} onChange={handleChange} className={`${inputClass} border-blue-200`} />
                                </div>
                            </div>
                        </div>
                    )}

                    <button
                        onClick={() => onSave(form)}
                        className="w-full bg-[#1632A6] hover:bg-[#1e40af] text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
                    >
                        {mode === 'edit' ? 'Actualizar Cargo' : 'Registrar Cargo'} <Save size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CargoFormModal;