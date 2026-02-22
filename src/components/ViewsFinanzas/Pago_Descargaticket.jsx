import React, { useState } from 'react';

const PagoFormulario = () => {
  const [formData, setFormData] = useState({
    nombre: '',
    monto: '',
    fecha: '',
    descripcion: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Aquí podrías enviar los datos a tu backend o generar un PDF
    console.log('Ticket generado:', formData);
    alert('Ticket generado ✅');
  };

  return (
    <div className="w-full">
      <h3 className="text-xl md:text-2xl font-bold mb-6 text-gray-800 text-center">
        Ticket de Pago
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4">

        <div className="flex flex-col md:flex-row gap-4">
          <input
            type="text"
            name="nombre"
            value={formData.nombre}
            onChange={handleChange}
            placeholder="Nombre del cliente"
            className="flex-1 p-3 rounded-2xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <input
            type="number"
            name="monto"
            value={formData.monto}
            onChange={handleChange}
            placeholder="Monto ($)"
            className="flex-1 p-3 rounded-2xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <input
          type="date"
          name="fecha"
          value={formData.fecha}
          onChange={handleChange}
          className="w-full p-3 rounded-2xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />

        <textarea
          name="descripcion"
          value={formData.descripcion}
          onChange={handleChange}
          placeholder="Descripción del pago / Observaciones"
          rows={4}
          className="w-full p-3 rounded-2xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />

        <button
          type="submit"
          className="w-full bg-[#1632A6] hover:bg-[#1e40af] text-white px-6 py-3 rounded-full font-semibold transition-all shadow-lg"
        >
          Generar Ticket
        </button>
      </form>
    </div>
  );
};

export default PagoFormulario;