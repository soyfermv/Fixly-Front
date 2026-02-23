import React, { useState } from "react";
import { SEGUIMIENTO_REPORTE } from "../../data/mockData";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

const SeguimientoReporte = () => {
  const [reporte] = useState(SEGUIMIENTO_REPORTE);
  const navigate = useNavigate(); // ✅ AQUÍ DENTRO

  const getStatusStyles = (estatus) => {
    switch (estatus) {
      case "En proceso":
        return "bg-orange-100 text-orange-600";
      case "Realizado":
        return "bg-green-100 text-green-600";
      case "Pendiente":
        return "bg-red-100 text-red-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <div className="relative z-50 w-full p-4 md:p-6 bg-gray-100 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <button
          type="button"
          onClick={() => {
            console.log("CLICK FUNCIONA");
            navigate(-1);
          }}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition font-medium"
        >
          <ArrowLeft size={18} />
          Volver
        </button>
        <h2 className="text-3xl font-bold text-gray-800">
          Seguimiento del Reporte
        </h2>
      </div>

      {/* Card principal */}
      <div className="bg-white rounded-[2rem] p-8 shadow-xl border border-gray-100 mb-8">

        <div className="flex justify-between items-start mb-6">
          <div>
            <h3 className="text-2xl font-bold text-gray-800">
              {reporte.concepto}
            </h3>
            <p className="text-gray-500 mt-1">
              {reporte.fraccionamiento}
            </p>
            <p className="text-gray-600 mt-4">
              {reporte.descripcion}
            </p>
          </div>

          <span
            className={`px-6 py-2 rounded-full font-semibold ${getStatusStyles(
              reporte.estatus
            )}`}
          >
            {reporte.estatus}
          </span>
        </div>

        <p className="text-sm text-gray-400">
          Creado el {reporte.fechaCreacion}
        </p>
      </div>

      {/* Historial */}
      <div className="bg-white rounded-[2rem] p-8 shadow-xl border border-gray-100">

        <h3 className="text-xl font-bold text-gray-800 mb-6">
          Historial de seguimiento
        </h3>

        <div className="space-y-6">
          {reporte.historial.map((item, index) => (
            <div key={item.id} className="flex items-start gap-4">

              {/* Línea vertical */}
              <div className="flex flex-col items-center">
                <div className="w-4 h-4 bg-[#1632A6] rounded-full"></div>
                {index !== reporte.historial.length - 1 && (
                  <div className="w-1 h-16 bg-gray-200"></div>
                )}
              </div>

              {/* Contenido */}
              <div className="bg-gray-50 p-5 rounded-2xl w-full">
                <p className="font-semibold text-gray-700">
                  {item.usuario}
                </p>
                <p className="text-gray-600 mt-1">
                  {item.accion}
                </p>
                <p className="text-sm text-gray-400 mt-2">
                  {item.fecha}
                </p>
              </div>

            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

export default SeguimientoReporte;