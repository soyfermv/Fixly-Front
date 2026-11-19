import AsyncButton from "../AsyncButton";
import React, { useState, useEffect } from 'react';
import { X, ClipboardList, Save, Loader2 } from 'lucide-react';
import { getConceptosPago, getLotes, getUsuarios } from '../../services/authServiceTemp';
import { playSaveSound } from '../../Utils/sounds';

const CargoFormModal = ({ isOpen, onClose, onSave, mode = 'add', initialData, error }) => {
    const isEdit = mode === 'edit';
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
        fecha_emision: new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(new Date()),
        fecha_vencimiento: '',
    });

    const formatDateForInput = (fecha) => {
        if (!fecha) return '';
        return fecha.split('T')[0];
    };

    const calcularFechaVencimiento = (fechaEmision, concepto) => {
        if (!concepto) return '';
        const fechaBase = fechaEmision ? new Date(`${fechaEmision}T00:00:00`) : new Date();
        const diaCobro = Number(concepto.dia_cobro || 1);
        const diasGracia = Number(concepto.dias_gracia || 0);
        const ultimoDiaDelMes = (anio, mes) => new Date(anio, mes + 1, 0).getDate();
        const diaAjustado = Math.min(diaCobro, ultimoDiaDelMes(fechaBase.getFullYear(), fechaBase.getMonth()));
        let vencimiento = new Date(fechaBase.getFullYear(), fechaBase.getMonth(), diaAjustado);

        // Si el día de cobro ya pasó, el vencimiento corresponde al siguiente mes.
        if (vencimiento < fechaBase) {
            const siguienteMes = fechaBase.getMonth() + 1;
            const anioSiguiente = fechaBase.getFullYear() + Math.floor(siguienteMes / 12);
            const mesSiguiente = siguienteMes % 12;
            const diaSiguienteAjustado = Math.min(diaCobro, ultimoDiaDelMes(anioSiguiente, mesSiguiente));
            vencimiento = new Date(anioSiguiente, mesSiguiente, diaSiguienteAjustado);
        }

        vencimiento.setDate(vencimiento.getDate() + diasGracia);

        return [
            vencimiento.getFullYear(),
            String(vencimiento.getMonth() + 1).padStart(2, '0'),
            String(vencimiento.getDate()).padStart(2, '0'),
        ].join('-');
    };

    useEffect(() => {
        if (isOpen) {
            fetchData();
            if (isEdit && initialData) {
                setForm({
                    ...initialData,
                    fecha_emision: formatDateForInput(initialData.fecha_emision),
                    fecha_vencimiento: formatDateForInput(initialData.fecha_vencimiento),
                });
            }
        }
    }, [isOpen, initialData, isEdit]);

    const fetchData = async () => {
        setLoadingData(true);
        try {
            const [resCon, resLot, resUsr] = await Promise.all([
                getConceptosPago(),
                getLotes(),
                getUsuarios()
            ]);
            setConceptos((resCon.data?.data || resCon.data || []).filter(c => !c.es_automatico_reporte));
            setLotes(resLot.data?.data || resLot.data || []);
            setUsuarios(resUsr.data?.data || resUsr.data || []);
        } catch (error) {
            console.error("Error al cargar datos:", error);
        } finally {
            setLoadingData(false);
        }
    };

    const handleLoteChange = (e) => {
        const loteId = e.target.value;
        const loteSeleccionado = lotes.find(l => l.id === parseInt(loteId));
        setForm(prev => ({
            ...prev,
            id_lote: loteId,
            id_usuario: (loteSeleccionado?.residentes_asignados || []).some(u => Number(u.id) === Number(prev.id_usuario)) ? prev.id_usuario : loteSeleccionado?.residentes_asignados?.length === 1 ? String(loteSeleccionado.residentes_asignados[0].id) : ''
        }));
    };

    const handleConceptoChange = (e) => {
        const conceptoId = e.target.value;
        const concepto = conceptos.find(c => c.id === parseInt(conceptoId));

        if (concepto) {
            setForm(prev => ({
                ...prev,
                id_concepto_pago: conceptoId,
                monto: concepto.monto_base,
                monto_recargo: concepto.recargo,
                fecha_vencimiento: calcularFechaVencimiento(prev.fecha_emision, concepto)
            }));
        } else {
            setForm({
                id_concepto_pago: '',
                id_lote: '',
                id_usuario: '',
                monto: '',
                monto_recargo: 0,
                fecha_emision: '',
                fecha_vencimiento: '',
            });
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => {
            if (name !== 'fecha_emision') return { ...prev, [name]: value };

            const concepto = conceptos.find(c => c.id === Number(prev.id_concepto_pago));
            return {
                ...prev,
                fecha_emision: value,
                fecha_vencimiento: concepto ? calcularFechaVencimiento(value, concepto) : prev.fecha_vencimiento,
            };
        });
    };

    const handleSubmit = () => {
        return onSave(form);
    };

    if (!isOpen) return null;

    const loteActual = lotes.find(l => Number(l.id) === Number(form.id_lote));
    const residentesPermitidos = new Set((loteActual?.residentes_asignados || []).map(u => Number(u.id)));
    const usuariosDelLote = usuarios.filter(u => residentesPermitidos.has(Number(u.id)) || (isEdit && Number(form.id_lote) === Number(initialData?.id_lote) && Number(u.id) === Number(initialData?.id_usuario)));
    const inputClass = "w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1";
    const labelClass = "text-xs font-bold text-gray-400 uppercase ml-2";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="bg-white rounded-[2rem] p-8 relative w-[95%] max-w-lg shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto">

                <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition text-gray-400">
                    <X size={20} />
                </button>

                <div className="flex flex-col gap-6">
                    {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

                    <div className="flex items-center gap-3">
                        <div className="bg-[#1632A6] text-white p-2 rounded-xl">
                            <ClipboardList size={20} />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-800 tracking-tight uppercase">
                            {isEdit ? 'Editar Cargo' : 'Nuevo Cargo'}
                        </h3>
                    </div>

                    {loadingData ? (
                        <div className="flex flex-col items-center py-10">
                            <Loader2 className="animate-spin text-blue-600" size={32} />
                        </div>
                    ) : (
                        <div className="space-y-4">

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
                                    <select name="id_usuario" value={form.id_usuario} onChange={handleChange} disabled={!form.id_lote} className={inputClass}>
                                        <option value="">Seleccionar residente...</option>
                                        {usuariosDelLote.map(u => <option key={u.id} value={u.id}>{u.nombre} {u.apellido_paterno}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="flex-1">
                                    <label className={labelClass}>Monto</label>
                                    <input type="number" name="monto" value={form.monto} onChange={handleChange} className={`${inputClass} font-bold text-blue-700 bg-blue-50`} />
                                </div>
                                <div className="flex-1">
                                    <label className={labelClass}>Recargo</label>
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
                                    <input type="date" name="fecha_vencimiento" value={form.fecha_vencimiento} readOnly className={`${inputClass} border-blue-200`} />
                                    <p className="mt-1 text-xs text-gray-500">Se calcula con el día de cobro y los días de gracia del concepto.</p>
                                </div>
                            </div>

                        </div>
                    )}

                    <AsyncButton loadingLabel="Guardando..."
                        onClick={() => { playSaveSound(); return handleSubmit(); }}
                        className="w-full bg-[#1632A6] hover:bg-[#1e40af] text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
                    >
                        {isEdit ? 'Actualizar Cargo' : 'Registrar Cargo'} <Save size={18} />
                    </AsyncButton>

                </div>
            </div>
        </div>
    );
};

export default CargoFormModal;
