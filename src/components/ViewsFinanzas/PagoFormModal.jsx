import React, { useState, useEffect } from 'react';
import { X, DollarSign, Save, Loader2 } from 'lucide-react';
import { getCargos } from '../../services/authServiceTemp';

const PagoFormModal = ({ isOpen, onClose, onSave, mode = 'add', initialData }) => {
    const [cargosPendientes, setCargosPendientes] = useState([]);
    const [loadingCargos, setLoadingCargos] = useState(false);

    const [form, setForm] = useState({
        id_cargo:      '',
        monto:         '',
        metodo_pago:   '',
        referencia:    '',
        usuario_info:  '',
        concepto_info: ''
    });

    useEffect(() => {
        if (isOpen) {
            fetchCargos();
            if (mode === 'edit' && initialData) {
                setForm({
                    id_cargo:      initialData.id_cargo    || '',
                    monto:         initialData.monto       || '',
                    metodo_pago:   initialData.metodo_pago || '',
                    referencia:    initialData.referencia  || '',
                    usuario_info:  initialData.usuario?.nombre || '',
                    // 👇 snake_case
                    concepto_info: initialData.cargo?.concepto_pago?.nombre ?? 'Comisión por reporte'
                });
            } else {
                setForm({ id_cargo: '', monto: '', metodo_pago: '', referencia: '', usuario_info: '', concepto_info: '' });
            }
        }
    }, [isOpen, initialData, mode]);

    const fetchCargos = async () => {
    setLoadingCargos(true);
    try {
        const res = await getCargos();
        console.log('Todos los cargos:', res.data);          // 👈
        const pendientes = res.data.filter(c => c.estatus !== 'pagado');
        console.log('Cargos pendientes:', pendientes);        // 👈
        setCargosPendientes(pendientes);
    } catch (error) {
        console.error("Error al cargar cargos:", error);
    } finally {
        setLoadingCargos(false);
    }
};

    const handleCargoChange = (e) => {
        const id = e.target.value;
        const cargoSelected = cargosPendientes.find(c => c.id === parseInt(id));

        if (cargoSelected) {
            setForm({
                ...form,
                id_cargo:      id,
                monto:         parseFloat(cargoSelected.monto) + parseFloat(cargoSelected.monto_recargo || 0),
                usuario_info:  `${cargoSelected.usuario?.nombre} - Lote ${cargoSelected.lote?.numero ?? 'N/A'}`,
                // 👇 snake_case
                concepto_info: cargoSelected.concepto_pago?.nombre ?? 'Comisión por reporte'
            });
        } else {
            setForm({ ...form, id_cargo: '', monto: '', usuario_info: '', concepto_info: '' });
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="bg-white rounded-[2rem] p-8 relative w-[95%] max-w-md shadow-2xl border border-gray-100">
                <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition text-gray-400">
                    <X size={20} />
                </button>

                <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-3">
                        <div className="bg-[#1632A6] text-white p-2 rounded-xl">
                            <DollarSign size={20} />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-800 tracking-tight uppercase">
                            {mode === 'edit' ? 'Editar Pago' : 'Registrar Pago'}
                        </h3>
                    </div>

                    <div className="space-y-4">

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
                                            {/* 👇 snake_case */}
                                            {c.concepto_pago?.nombre ?? 'Comisión por reporte'} — {c.usuario?.nombre} (Lote {c.lote?.numero ?? 'N/A'})
                                        </option>
                                    ))}
                                </select>
                            )}
                        </div>

                        {/* Info del cargo seleccionado */}
                        {form.usuario_info && (
                            <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
                                <p className="text-xs font-bold text-blue-400 uppercase tracking-wider">Detalles del cobro</p>
                                <p className="text-sm text-blue-800 font-semibold mt-1">{form.usuario_info}</p>
                                <p className="text-xs text-blue-600">{form.concepto_info}</p>
                            </div>
                        )}

                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className="text-xs font-bold text-gray-400 uppercase ml-2">Monto Total</label>
                                <input
                                    type="number"
                                    name="monto"
                                    value={form.monto}
                                    onChange={handleChange}
                                    className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-bold mt-1"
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

                    <button
                        onClick={() => onSave(form)}
                        disabled={!form.id_cargo || !form.metodo_pago}
                        className="w-full bg-[#1632A6] hover:bg-[#1e40af] disabled:bg-gray-300 text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
                    >
                        {mode === 'edit' ? 'Actualizar Pago' : 'Registrar Pago'} <Save size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PagoFormModal;