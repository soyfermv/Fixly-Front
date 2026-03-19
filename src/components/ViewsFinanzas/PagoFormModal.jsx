import React, { useState, useEffect } from 'react'; // Se agregaron hooks
import { X, DollarSign, Save } from 'lucide-react';

const PagoFormModal = ({ isOpen, onClose, onSave, mode = 'add', initialData }) => {
    if (!isOpen) return null;

    // 1. Estado local para capturar todos los campos del pago
    const [form, setForm] = useState({
        usuario: '',
        email: '',
        fraccionamiento: '',
        lote: '',
        concepto: '',
        monto: '',
        metodo: '',
        statusId: '2' // Por defecto "Por pagar"
    });

    // 2. Sincronizar el formulario al editar o abrir
    useEffect(() => {
        if (isOpen) {
            setForm({
                usuario: initialData?.usuario || '',
                email: initialData?.email || '',
                fraccionamiento: initialData?.fraccionamiento || '',
                lote: initialData?.lote || '',
                concepto: initialData?.concepto || '',
                monto: initialData?.monto || '',
                metodo: initialData?.metodo || '',
                statusId: initialData?.statusId?.toString() || '2'
            });
        }
    }, [isOpen, initialData]);

    // 3. Manejador de cambios genérico
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const isEdit = mode === 'edit';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="bg-white rounded-[2rem] p-8 relative w-[95%] max-w-md shadow-2xl border border-gray-100">
                
                {/* Botón cerrar */}
                <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition text-gray-400">
                    <X size={20} />
                </button>

                <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-3">
                        <div className="bg-[#1632A6] text-white p-2 rounded-xl">
                            <DollarSign size={20} />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-800 tracking-tight uppercase">
                            {isEdit ? 'Editar Pago' : 'Nuevo Pago'}
                        </h3>
                    </div>

                    {/* Formulario Controlado */}
                    <div className="space-y-4">
                        {/* Titular */}
                        <div>
                            <label className="text-xs font-bold text-gray-400 uppercase ml-2">Titular del pago</label>
                            <input 
                                type="text"
                                name="usuario"
                                value={form.usuario}
                                onChange={handleChange}
                                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                                placeholder="Ej. Juan Pérez"
                            />
                        </div>

                        {/* Correo */}
                        <div>
                            <label className="text-xs font-bold text-gray-400 uppercase ml-2">Correo Electrónico</label>
                            <input 
                                type="text"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                                placeholder="Ej. juan.p@correo.com"
                            />
                        </div>

                        {/* Fraccionamiento y Lote */}
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className="text-xs font-bold text-gray-400 uppercase ml-2">Fraccionamiento</label>
                                <select 
                                    name="fraccionamiento"
                                    value={form.fraccionamiento}
                                    onChange={handleChange}
                                    className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1 cursor-pointer"
                                >
                                    <option value="">Seleccionar...</option>
                                    <option value="Villareal">Villareal</option>
                                    <option value="Palmeras">Palmeras</option>
                                </select>
                            </div>
                            <div className="flex-1">
                                <label className="text-xs font-bold text-gray-400 uppercase ml-2">Lote</label>
                                <input 
                                    type="text"
                                    name="lote"
                                    value={form.lote}
                                    onChange={handleChange}
                                    className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                                    placeholder="Lote 8-A"
                                />
                            </div>
                        </div>

                        {/* Concepto y Monto */}
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className="text-xs font-bold text-gray-400 uppercase ml-2">Concepto</label>
                                <input 
                                    type="text"
                                    name="concepto"
                                    value={form.concepto}
                                    onChange={handleChange}
                                    className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                                    placeholder="Ej. Mantenimiento general"
                                />
                            </div>
                            <div className="flex-1">
                                <label className="text-xs font-bold text-gray-400 uppercase ml-2">Monto</label>
                                <input 
                                    type="number" 
                                    name="monto"
                                    value={form.monto}
                                    onChange={handleChange}
                                    className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                                    placeholder="$0.00"
                                />
                            </div>
                        </div>

                        {/* Método y Status */}
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className="text-xs font-bold text-gray-400 uppercase ml-2">Método</label>
                                <select 
                                    name="metodo"
                                    value={form.metodo}
                                    onChange={handleChange}
                                    className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1 cursor-pointer"
                                >
                                    <option value="">Seleccionar...</option>
                                    <option value="Efectivo">Efectivo</option>
                                    <option value="Transferencia">Transferencia</option>
                                    <option value="Tarjeta">Tarjeta</option>
                                </select>
                            </div>
                            <div className="flex-1">
                                <label className="text-xs font-bold text-gray-400 uppercase ml-2">Status</label>
                                <select 
                                    name="statusId"
                                    value={form.statusId}
                                    onChange={handleChange}
                                    className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1 cursor-pointer"
                                >
                                    <option value="1">Pagado</option>
                                    <option value="2">Por pagar</option>
                                    <option value="3">Siguiente pago</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={() => onSave(form)} // Se envía el estado completo
                        className="w-full bg-[#1632A6] hover:bg-[#1e40af] text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
                    >
                        {isEdit ? 'Actualizar Pago' : 'Registrar Pago'} <Save size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PagoFormModal;