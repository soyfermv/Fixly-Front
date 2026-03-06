import React, { useState } from "react";
import { SEGUIMIENTO_REPORTE } from "../../data/mockData";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

const SeguimientoReporte = () => {
  const [reporte] = useState(SEGUIMIENTO_REPORTE);
  const navigate = useNavigate();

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
    <div className="relative z-50 w-full p-4 md:p-6 bg-gray-100 min-h-screen font-sans">
      
      {/* Header Responsivo y Homogéneo */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <button
          type="button"
          onClick={() => {
            console.log("CLICK FUNCIONA");
            navigate(-1);
          }}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition font-medium group"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span className="whitespace-nowrap">Volver</span>
        </button>
        <h2 className="text-3xl md:text-3xl font-bold text-gray-800 text-right">
          Seguimiento del Reporte
        </h2>
      </div>

      {/* Card principal de Información */}
      <div className="bg-white rounded-[2rem] p-6 md:p-8 shadow-xl border border-gray-100 mb-8">
        {/* Cambiamos a flex-col en móvil para evitar que el estatus choque con el título */}
        <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mb-6">
          <div className="flex-1">
            <h3 className="text-2xl font-bold text-gray-800 leading-tight">
              {reporte.concepto}
            </h3>
            <p className="text-gray-500 mt-1 font-medium whitespace-nowrap">
              {reporte.fraccionamiento} - {reporte.lote}
            </p>
            <p className="text-gray-600 mt-4 leading-relaxed">
              {reporte.descripcion}
            </p>
          </div>

          {/* Badge con whitespace-nowrap para que no se parta */}
          <span
            className={`px-6 py-2 rounded-full font-semibold whitespace-nowrap shadow-sm ${getStatusStyles(
              reporte.estatus
            )}`}
          >
            {reporte.estatus}
          </span>
        </div>

        <p className="text-sm text-gray-400 font-medium whitespace-nowrap border-t border-gray-50 pt-4">
          Creado el {reporte.fechaCreacion}
        </p>
      </div>

      {/* Card de Historial / Timeline */}
      <div className="bg-white rounded-[2rem] p-6 md:p-8 shadow-xl border border-gray-100">
        <h3 className="text-xl font-bold text-gray-800 mb-8 px-2">
          Historial de seguimiento
        </h3>

        <div className="space-y-0">
          {reporte.historial.map((item, index) => (
            <div key={item.id} className="flex items-stretch gap-4 md:gap-6">

              {/* Línea vertical y punto de control */}
              <div className="flex flex-col items-center">
                <div className="w-4 h-4 bg-[#1632A6] rounded-full ring-4 ring-blue-50 shadow-sm z-10"></div>
                {index !== reporte.historial.length - 1 && (
                  <div className="w-0.5 h-full bg-gray-200"></div>
                )}
              </div>

              {/* Contenido con espaciado interno px-6 para homogeneidad */}
              <div className="pb-8 w-full">
                <div className="bg-gray-50 p-5 md:p-6 rounded-2xl w-full border border-transparent hover:border-gray-200 transition-colors">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-2">
                    <p className="font-bold text-gray-700 whitespace-nowrap">
                      {item.usuario}
                    </p>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest whitespace-nowrap">
                      {item.fecha}
                    </p>
                  </div>
                  <p className="text-gray-600 font-medium leading-relaxed">
                    {item.accion}
                  </p>
                </div>
              </div>

            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SeguimientoReporte;