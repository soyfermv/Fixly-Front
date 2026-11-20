import AsyncButton from "../AsyncButton";
import React, { useState, useEffect, useCallback } from 'react';
import { X, DollarSign, Save, Loader2, AlertCircle } from 'lucide-react';
import { getCargos, getCargo, getPagos } from '../../services/authServiceTemp';
import { playSaveSound } from '../../Utils/sounds';

const PagoFormModal = ({ isOpen, onClose, onSave, mode = 'add', initialData }) => {
    const [cargosPendientes, setCargosPendientes] = useState([]);
    const [loadingCargos, setLoadingCargos] = useState(false);
    const [cargoActual, setCargoActual] = useState(null);
    const [pagos, setPagos] = useState([]);
    const [error, setError] = useState('');

    const [form, setForm] = useState({
        id_cargo: '',
        monto: '',
        metodo_pago: '',
        referencia: '',
        usuario_info: '',
        concepto_info: ''
    });

    const fetchCargos = useCallback(async () => {
        setLoadingCargos(true);
        try {
            const [cargosRes, pagosRes] = await Promise.all([getCargos(), getPagos()]);
            setPagos(Array.isArray(pagosRes.data) ? pagosRes.data : []);
            const cargos = Array.isArray(cargosRes.data) ? cargosRes.data : [];
            if (mode === 'edit' && initialData?.id_cargo) {
                const cargoRes = await getCargo(initialData.id_cargo);
                setCargoActual(cargoRes.data);
            }
            const pendientes = cargos.filter(c =>
                c.activo !== false && c.activo !== 0 && ['pendiente', 'vencido'].includes(c.estatus?.toLowerCase())
            );
            setCargosPendientes(pendientes);
        } catch (error) {
            console.error("Error al cargar cargos:", error);
        } finally {
            setLoadingCargos(false);
        }
    }, [mode, initialData?.id_cargo]);

    useEffect(() => {
        if (isOpen) {
            fetchCargos();
            setError('');
            if (mode === 'edit' && initialData) {
                setForm({
                    id_cargo: initialData.id_cargo || '',
                    monto: initialData.monto || '',
                    metodo_pago: initialData.metodo_pago || '',
                    referencia: initialData.referencia || '',
                    usuario_info: initialData.usuario?.nombre || '',
                    // 🚀 Rescatado de V2: Fallback para reportes
                    concepto_info: initialData.cargo?.concepto_pago?.nombre ?? 'Comisión por reporte'
                });
                setCargoActual(initialData.cargo || null);
            } else {
                setForm({ id_cargo: '', monto: '', metodo_pago: '', referencia: '', usuario_info: '', concepto_info: '' });
                setCargoActual(null);
            }
        }
    }, [isOpen, initialData, mode, fetchCargos]);

    const handleCargoChange = (e) => {
        const id = e.target.value;
        const cargoSelected = cargosPendientes.find(c => c.id === parseInt(id));

        if (cargoSelected) {
            const pagoActivo = pagos.some(p => Number(p.id_cargo) === cargoSelected.id && (p.activo === true || p.activo === 1));
            if (pagoActivo || cargoSelected.activo === false || cargoSelected.activo === 0 || cargoSelected.estatus?.toLowerCase() === 'pagado') {
                setError('Este cargo ya tiene un pago activo o no está disponible para pago.');
                setCargoActual(null);
                setForm({ ...form, id_cargo: '', monto: '', usuario_info: '', concepto_info: '' });
                return;
            }
            setError('');
            setCargoActual(cargoSelected);
            setForm({
                ...form,
                id_cargo: id,
                // Usamos el atributo inteligente del Back (V2)
                monto: cargoSelected.total_a_pagar,
                usuario_info: `${cargoSelected.usuario?.nombre} - Lote ${cargoSelected.lote?.numero ?? 'N/A'}`,
                concepto_info: cargoSelected.concepto_pago?.nombre ?? 'Comisión por reporte'
            });
        } else {
            setCargoActual(null);
            setForm({ ...form, id_cargo: '', monto: '', usuario_info: '', concepto_info: '' });
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        const monto = Number(form.monto);
        const total = Number(cargoActual?.total_a_pagar);
        const pagoActivo = pagos.some(p => Number(p.id_cargo) === Number(form.id_cargo) && (p.activo === true || p.activo === 1) && p.id !== initialData?.id);

        if (!cargoActual || cargoActual.activo === false || cargoActual.activo === 0 || cargoActual.estatus?.toLowerCase() === 'pagado') {
            setError('El cargo está inactivo o ya fue pagado.');
            return;
        }
        if (pagoActivo) {
            setError('Este cargo ya tiene un pago activo.');
            return;
        }
        if (!Number.isFinite(monto) || monto <= 0 || Math.abs(monto - total) > 0.005) {
            setError(`El monto debe ser exactamente $${total.toFixed(2)}.`);
            return;
        }
        setError('');
        try {
            await onSave({ ...form, monto });
        } catch (submitError) {
            const status = submitError?.response?.status;
            setError(status === 404
                ? 'El cargo ya no existe.'
                : status === 422
                    ? (submitError.response?.data?.message || 'El backend rechazó la validación del pago.')
                    : submitError.message || 'No se pudo guardar el pago.');
        }
    };

    const pagoConfirmado = mode === 'edit' && initialData?.estatus?.toLowerCase() === 'pagado';

    if (!isOpen) return null;
    const tieneRecargoAplicado = cargoActual && parseFloat(cargoActual.total_a_pagar) > parseFloat(cargoActual.monto);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="bg-white rounded-[2rem] p-8 relative w-[95%] max-md shadow-2xl border border-gray-100 max-w-md">
                <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition text-gray-400">
                    <X size={20} />
                </button>

                <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-3">
                        <div className="bg-[#1632A6] text-white p-2 rounded-xl">
                            <div className="bg-[#1632A6] text-white p-2 rounded-xl">
                                <DollarSign size={20} />
                            </div>
                        </div>
                        <h3 className="text-2xl font-bold text-gray-800 tracking-tight uppercase">
                            {mode === 'edit' ? 'Editar Pago' : 'Registrar Pago'}
                        </h3>
                    </div>

                    <div className="space-y-4">
                        {error && <p className="text-sm font-semibold text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">{error}</p>}
                        {/* Selección de Cargo */}
                        <div>
                            <label className="text-xs font-bold text-gray-400 uppercase ml-2">Deuda / Cargo Pendiente</label>
                            {loadingCargos ? (
                                <div className="flex items-center gap-2 mt-2 ml-2">
                                    <Loader2 className="animate-spin text-blue-600" size={16} />
                                    <span className="text-sm text-gray-500">Cargando cargos...</span>
                                </div>
                            ) : (
                                <select
                                    name="id_cargo"
                                    value={form.id_cargo}
                                    onChange={handleCargoChange}
                                    disabled={mode === 'edit'}
                                    className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1 cursor-pointer disabled:opacity-50"
                                >
                                    <option value="">Selecciona una deuda...</option>
                                    {cargosPendientes.map(c => (
                                        <option key={c.id} value={c.id}>
                                            {c.concepto_pago?.nombre ?? 'Comisión por reporte'} — {c.usuario?.nombre}
                                        </option>
                                    ))}
                                </select>
                            )}
                        </div>
                        {form.usuario_info && (
                            <div className={`p-4 rounded-2xl border transition-all ${tieneRecargoAplicado ? 'bg-amber-50 border-amber-100' : 'bg-blue-50 border-blue-100'}`}>
                                <p className={`text-xs font-bold uppercase tracking-wider ${tieneRecargoAplicado ? 'text-amber-400' : 'text-blue-400'}`}>Detalles del cobro</p>
                                <p className={`text-sm font-semibold mt-1 ${tieneRecargoAplicado ? 'text-amber-800' : 'text-blue-800'}`}>{form.usuario_info}</p>
                                <p className={`text-xs ${tieneRecargoAplicado ? 'text-amber-600' : 'text-blue-600'}`}>{form.concepto_info}</p>

                                {tieneRecargoAplicado && (
                                    <div className="flex items-center gap-1.5 mt-2 text-amber-600 font-bold text-[10px] uppercase animate-pulse">
                                        <AlertCircle size={12} />
                                        <span>Incluye recargo por vencimiento (${cargoActual.monto_recargo})</span>
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className="text-xs font-bold text-gray-400 uppercase ml-2">Monto a Pagar</label>
                                <input
                                    type="number"
                                    name="monto"
                                    value={form.monto}
                                    onChange={handleChange}
                                    disabled={pagoConfirmado}
                                    className={`w-full border py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 font-bold mt-1 transition-colors ${tieneRecargoAplicado ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-gray-50 border-gray-200 text-gray-600'}`}
                                    placeholder="0.00"
                                />
                            </div>
                            <div className="flex-1">
                                <label className="text-xs font-bold text-gray-400 uppercase ml-2">Referencia</label>
                                <input
                                    type="text"
                                    name="referencia"
                                    value={form.referencia}
                                    onChange={handleChange}
                                    className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                                    placeholder="# Transacción"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-gray-400 uppercase ml-2">Método de Pago</label>
                            <select
                                name="metodo_pago"
                                value={form.metodo_pago}
                                onChange={handleChange}
                                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1 cursor-pointer"
                            >
                                <option value="">Seleccionar...</option>
                                <option value="Efectivo">Efectivo</option>
                                <option value="Transferencia">Transferencia</option>
                                <option value="Tarjeta">Tarjeta</option>
                            </select>
                        </div>
                    </div>

                    <AsyncButton loadingLabel="Guardando..."
                        onClick={() => { playSaveSound(); return handleSubmit(); }}
                        disabled={!form.id_cargo || !form.metodo_pago || pagoConfirmado}
                        className="w-full bg-[#1632A6] hover:bg-[#1e40af] disabled:bg-gray-300 text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
                    >
                        {pagoConfirmado ? 'Pago confirmado' : mode === 'edit' ? 'Actualizar Pago' : 'Registrar Pago'} <Save size={18} />
                    </AsyncButton>
                </div>
            </div>
        </div>
    );
};

export default PagoFormModal;
