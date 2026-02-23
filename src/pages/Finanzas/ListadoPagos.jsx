import React, { useState } from 'react';
import { Download, X } from 'lucide-react';
import { PAGOS_DATA } from '../../data/mockData';
import PagoFormulario from '../../components/ViewsFinanzas/Pago_Descargaticket'; // Asegúrate que la ruta sea correcta
import jsPDF from 'jspdf';

const descargarTickets = (pagos) => {
    const doc = new jsPDF();

    pagos.forEach((pago, index) => {
        // Título
        doc.setFontSize(16);
        doc.text('TICKET DE PAGO', 105, 20, { align: 'center' });

        // Datos del pago
        doc.setFontSize(12);
        doc.text(`Nombre: ${pago.nombre}`, 20, 40);
        doc.text(`Monto: $${pago.monto}`, 20, 50);
        doc.text(`Fecha: ${pago.fecha}`, 20, 60);
        doc.text(`Descripción: ${pago.descripcion || '---'}`, 20, 70);

        // Si no es el último pago, agrega una nueva página
        if (index < pagos.length - 1) doc.addPage();
    });

    // Descargar PDF
    doc.save('tickets.pdf');
};
const ListadoPagos = () => {
    const [pagos] = useState(PAGOS_DATA);
    const [showTicket, setShowTicket] = useState(false); // controla la visibilidad del ticket

    return (
        <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen">

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <h2 className="text-3xl md:text-4xl font-bold text-gray-800 tracking-tight">
                    Pagos
                </h2>
                <button
                    onClick={() => descargarTickets(PAGOS_DATA)}
                    className="flex items-center gap-2 bg-[#1632A6] text-white px-6 py-2 rounded-full"
                >
                    Descargar <Download size={18} />
                </button>
            </div>

            {/* Card principal */}
            <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100">
                <div className="overflow-x-auto">
                    <table className="w-full border-separate border-spacing-y-4 text-center min-w-[500px] md:min-w-full">
                        <thead>
                            <tr className="text-gray-600 text-xs md:text-sm font-bold">
                                <th className="py-3 bg-gray-50 rounded-xl">Nombre</th>
                                <th className="py-3 bg-gray-50 rounded-xl">Monto</th>
                                <th className="py-3 bg-gray-50 rounded-xl">Fecha</th>
                                <th className="py-3 bg-gray-50 rounded-xl">Opciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pagos.map((pago) => (
                                <tr key={pago.id} className="bg-gray-50">
                                    <td className="py-3 md:py-5 text-gray-700 font-normal truncate">{pago.nombre}</td>
                                    <td className="py-3 md:py-5 text-gray-800 font-normal">${pago.monto}</td>
                                    <td className="py-3 md:py-5">
                                        <span className="bg-purple-100 text-gray-700 px-4 md:px-6 py-1 md:py-2 rounded-full text-xs md:text-sm font-normal">
                                            {pago.fecha}
                                        </span>
                                    </td>
                                    <td className="py-3 md:py-5">
                                        <button className="bg-[#1632A6] hover:bg-[#1e40af] text-white px-4 md:px-6 py-1 md:py-2 rounded-full text-xs md:text-sm font-medium shadow-md transition-all w-full md:w-auto">
                                            Ver detalles
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Paginación */}
                <div className="flex flex-wrap justify-center items-center mt-6 md:mt-10 gap-2 md:gap-3 font-semibold text-gray-500">
                    <button className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center bg-green-500 text-white rounded-xl shadow-md text-sm md:text-base">1</button>
                    <button className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors text-sm md:text-base">2</button>
                    <span className="text-sm md:text-base">...</span>
                    <button className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center hover:bg-gray-100 rounded-xl transition-colors text-sm md:text-base">68</button>
                </div>
            </div>

            {/* Modal / Ticket */}
            {showTicket && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                    <div className="bg-white rounded-2xl p-6 md:p-10 relative w-[90%] md:w-[600px] shadow-2xl">
                        {/* Botón cerrar */}
                        <button
                            className="absolute top-4 right-4 p-2 bg-gray-200 rounded-full hover:bg-gray-300 transition"
                            onClick={() => setShowTicket(false)}
                        >
                            <X size={20} />
                        </button>

                        {/* Contenido del ticket */}
                        <PagoFormulario />
                    </div>
                </div>
            )}
        </div>
    );
};

export default ListadoPagos;