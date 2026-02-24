import React, { useState } from 'react';
import { PAGOS_DATA, USUARIOS_DATA, STATUS_DATA } from '../../data/mockData';
import { X, UserPlus, Download, Plus } from 'lucide-react';
import PagoFormulario from './Pago_Descargaticket';
import PagoFormModal from './PagoFormModal'; 
import ConfirmDeleteModal from '../ViewsAdministracion/ConfirmDeleteModal';

const ListadoPagos = () => {
    const [pagos] = useState(PAGOS_DATA);
    
    // Estados para Detalles (Tu lógica original)
    const [showModal, setShowModal] = useState(false);
    const [pagoSeleccionado, setPagoSeleccionado] = useState(null);

    // Estados para CRUD (Funcionalidad añadida)
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [modalMode, setModalMode] = useState('add');

    // Función para abrir modal con detalles (Tu lógica original)
    const verDetalles = (pago) => {
        setPagoSeleccionado(pago);
        setShowModal(true);
    };

    // Funciones para CRUD
    const handleOpenAdd = () => {
        setModalMode('add');
        setPagoSeleccionado(null);
        setIsFormOpen(true);
    };

    const handleOpenEdit = (pago) => {
        setModalMode('edit');
        setPagoSeleccionado(pago);
        setIsFormOpen(true);
    };

    const handleOpenDelete = (pago) => {
        setPagoSeleccionado(pago);
        setIsDeleteOpen(true);
    };

    // Función para obtener nombre del usuario por FK
    const getUsuarioNombre = (usuarioId) => {
        const user = USUARIOS_DATA.find(u => u.id === usuarioId);
        return user ? user.nombre : '---';
    };

    // Función para obtener estado del pago
    const getPagoBadge = (statusId) => {
        const status = STATUS_DATA.find(s => s.id === statusId);
        if (!status) return '';
        switch (status.pago) {
            case 'Pagado':
                return 'bg-blue-100 text-blue-800';
            case 'Por pagar':
                return 'bg-red-100 text-red-800';
            case 'Siguiente pago':
                return 'bg-yellow-100 text-yellow-800';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen">

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <h2 className="text-3xl md:text-4xl font-bold text-gray-800 tracking-tight">
                    Pagos
                </h2>

                <div className="flex gap-3">
                    <button
                        onClick={() => descargarTickets(PAGOS_DATA)}
                        className="flex items-center gap-2 bg-white border border-gray-200 text-gray-600 px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-all shadow-sm text-sm md:text-base hover:bg-gray-50"
                    >
                        Descargar <Download size={18} />
                    </button>
                    
                    {/* Botón Agregar Pago Activado */}
                    <button
                        onClick={handleOpenAdd}
                        className="flex items-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-all shadow-lg text-sm md:text-base"
                    >
                        Agregar pago <Plus size={18} />
                    </button>
                </div>
            </div>

            {/* Tabla */}
            <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100 overflow-x-auto">
                <table className="w-full border-separate border-spacing-y-4 text-center min-w-[600px] md:min-w-full">
                    <thead>
                        <tr className="text-gray-600 text-xs md:text-sm font-bold">
                            <th className="py-3 bg-gray-50 rounded-xl">ID</th>
                            <th className="py-3 bg-gray-50 rounded-xl">Usuario</th>
                            <th className="py-3 bg-gray-50 rounded-xl">Fraccionamiento</th>
                            <th className="py-3 bg-gray-50 rounded-xl">Monto</th>
                            <th className="py-3 bg-gray-50 rounded-xl">Fecha</th>
                            <th className="py-3 bg-gray-50 rounded-xl">Método</th>
                            <th className="py-3 bg-gray-50 rounded-xl">Status Pago</th>
                            <th className="py-3 bg-gray-50 rounded-xl">Opciones</th>
                        </tr>
                    </thead>

                    <tbody>
                        {pagos.map((pago) => (
                            <tr key={pago.id} className="bg-gray-50">
                                <td className="py-3 md:py-5 text-gray-700 font-normal">{pago.id}</td>
                                <td className="py-3 md:py-5 text-gray-700 font-normal">{getUsuarioNombre(pago.usuarioId)}</td>
                                <td className="py-3 md:py-5 text-gray-700 font-normal">{pago.fraccionamiento || '---'}</td>
                                <td className="py-3 md:py-5 text-gray-800 font-normal">${pago.monto}</td>
                                <td className="py-3 md:py-5 text-gray-700 font-normal">{pago.fecha}</td>
                                <td className="py-3 md:py-5 text-gray-700 font-normal">{pago.metodo || '---'}</td>
                                <td className="py-3 md:py-5">
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPagoBadge(pago.statusId)}`}>
                                        {STATUS_DATA.find(s => s.id === pago.statusId)?.pago || '---'}
                                    </span>
                                </td>
                                <td className="py-3 md:py-5">
                                    <div className="flex flex-col sm:flex-row justify-center gap-2 sm:gap-3">
                                        <button
                                            onClick={() => verDetalles(pago)}
                                            className="bg-[#1632A6] hover:bg-[#1e40af] text-white px-4 md:px-6 py-1 md:py-2 rounded-full text-xs md:text-sm font-medium shadow-sm transition-all w-full sm:w-auto"
                                        >
                                            Ver detalles
                                        </button>

                                        <button 
                                            onClick={() => handleOpenEdit(pago)}
                                            className="bg-emerald-400 hover:bg-emerald-500 text-white px-4 md:px-6 py-1 md:py-2 rounded-full text-xs md:text-sm font-semibold shadow-sm transition-all w-full sm:w-auto"
                                        >
                                            Editar
                                        </button>

                                        <button 
                                            onClick={() => handleOpenDelete(pago)}
                                            className="bg-rose-400 hover:bg-rose-500 text-white px-4 md:px-6 py-1 md:py-2 rounded-full text-xs md:text-sm font-semibold shadow-sm transition-all w-full sm:w-auto"
                                        >
                                            Eliminar
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal de Detalles (Tu diseño original) */}
            {showModal && pagoSeleccionado && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-[2rem] p-6 md:p-10 relative w-[90%] md:w-[600px] shadow-2xl">
                        <button
                            className="absolute top-6 right-6 p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition text-gray-500"
                            onClick={() => setShowModal(false)}
                        >
                            <X size={20} />
                        </button>

                        <PagoFormulario pago={pagoSeleccionado} />
                    </div>
                </div>
            )}

            {/* Modales de CRUD */}
            <PagoFormModal 
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                mode={modalMode}
                initialData={pagoSeleccionado}
                onSave={() => setIsFormOpen(false)}
            />

            <ConfirmDeleteModal 
                isOpen={isDeleteOpen}
                onClose={() => setIsDeleteOpen(false)}
                userName={`el pago #${pagoSeleccionado?.id}`}
                onConfirm={() => setIsDeleteOpen(false)}
            />
        </div>
    );
};

export default ListadoPagos;
