// PagoTicket.jsx
import React from "react";
import Logo from "../assets/logo/logo.png";

const PagoTicket = ({ pago }) => {
  return (
    <div
      id="ticket"
      className="w-[350px] p-6 bg-white rounded-2xl border border-gray-300 font-sans"
      style={{ fontFamily: "Arial, sans-serif" }}
    >
      {/* Logo */}
      <div className="flex justify-center mb-4">
        <img src={Logo} alt="Logo" className="w-24" />
      </div>

      {/* Encabezado */}
      <h2 className="text-center font-bold text-xl text-[#1632A6] mb-2">
        TICKET DE PAGO
      </h2>
      <hr className="border-gray-300 mb-4" />

      {/* Datos del pago */}
      <div className="text-sm text-gray-700 space-y-2">
        <div><strong>Nombre:</strong> {pago.nombre}</div>
        <div><strong>Monto:</strong> ${pago.monto}</div>
        <div><strong>Fecha:</strong> {pago.fecha}</div>
        <div><strong>Descripción:</strong> {pago.descripcion || "---"}</div>
      </div>

      <hr className="border-gray-300 my-4" />

      {/* Footer */}
      <div className="text-center text-xs text-gray-500">
        ¡Gracias por tu pago! <br />
        Powered by TuEmpresa
      </div>
    </div>
  );
};

export default PagoTicket;