import React from 'react';
import { X, DollarSign, Save } from 'lucide-react';

const PagoFormModal = ({ isOpen, onClose, onSave, mode = 'add', initialData }) => {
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
                            {mode === 'edit' ? 'Editar Pago' : 'Nuevo Pago'}
                        </h3>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="text-xs font-bold text-gray-400 uppercase ml-2">Monto</label>
                            <input 
                                type="number" 
                                defaultValue={initialData?.monto || ''}
                                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                                placeholder="0.00"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-400 uppercase ml-2">Método de Pago</label>
                            <select 
                                defaultValue={initialData?.metodo || ''}
                                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                            >
                                <option value="">Seleccionar...</option>
                                <option value="Efectivo">Efectivo</option>
                                <option value="Transferencia">Transferencia</option>
                                <option value="Tarjeta">Tarjeta</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-400 uppercase ml-2">Status</label>
                            <select 
                                defaultValue={initialData?.statusId || ''}
                                className="w-full bg-gray-50 border border-gray-200 py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1"
                            >
                                <option value="1">Pagado</option>
                                <option value="2">Por pagar</option>
                                <option value="3">Siguiente pago</option>
                            </select>
                        </div>
                    </div>

                    <button
                        onClick={onSave}
                        className="w-full bg-[#1632A6] hover:bg-[#1e40af] text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
                    >
                        {mode === 'edit' ? 'Actualizar Pago' : 'Registrar Pago'} <Save size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PagoFormModal;