import { useState, useEffect } from "react";

export default function MapeoCard() {
  const [lotes, setLotes] = useState([]);
  const [loteActivo, setLoteActivo] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    // Simulación de datos (luego lo conectamos a tu API Laravel)
    setLotes([
      {
        id: 1,
        numero: 7,
        propietario: "Juan Pérez",
        estadoCasa: "Habitada",
        reportes: 5,
        mantenimiento: "Al dia",
        mesesAdeudo: 0,
        alerta: "Fuga de agua",
        estado: "disponible",
        puntos: "100,100 200,100 200,180 100,180"
      },
      {
        id: 2,
        numero: 8,
        propietario: "María López",
        estadoCasa: "Habitada",
        reportes: 1,
        mantenimiento: "Adeudo",
        mesesAdeudo: 3,
        alerta: null,
        estado: "vendido",
        puntos: "220,100 320,100 320,180 220,180"
      }
    ]);
  }, []);

  const getColor = (estado) => {
    switch (estado) {
      case "disponible":
        return "rgba(34,197,94,0.6)";
      case "vendido":
        return "rgba(239,68,68,0.6)";
      case "apartado":
        return "rgba(234,179,8,0.6)";
      default:
        return "rgba(156,163,175,0.6)";
    }
  };

  return (
    <div className="w-full flex justify-center mt-6 relative">

      <div className="relative w-full max-w-[1000px]">

        <img
          src="https://i.pinimg.com/736x/c2/55/fb/c255fb136d887eeef3d0726d9308e6b1.jpg"
          alt="Plano"
          className="w-full rounded-xl select-none pointer-events-none"
        />

        <svg
          viewBox="0 0 1000 600"
          className="absolute top-0 left-0 w-full h-full"
        >
          {lotes.map((lote) => (
            <polygon
              key={lote.id}
              points={lote.puntos}
              fill={getColor(lote.estado)}
              stroke="#1f2937"
              strokeWidth="2"
              className="cursor-pointer transition-opacity hover:opacity-80"
              onMouseEnter={() => setLoteActivo(lote)}
              onMouseLeave={() => setLoteActivo(null)}
              onMouseMove={(e) =>
                setMousePos({
                  x: e.clientX,
                  y: e.clientY
                })
              }
            />
          ))}
        </svg>

      </div>

      {loteActivo && (
        <div
          style={{
            top: mousePos.y + 15,
            left: mousePos.x + 15
          }}
          className="fixed bg-white p-4 rounded-xl shadow-xl text-sm z-50 pointer-events-none min-w-[220px]"
        >
          <h4 className="font-semibold text-[15px] mb-2">
            Lote #{loteActivo.numero}
          </h4>

          <p>
            <strong>Propietario:</strong> {loteActivo.propietario}
          </p>

          <p>
            <strong>Estado:</strong> {loteActivo.estadoCasa}
          </p>

          <p>
            <strong>Reportes activos:</strong> {loteActivo.reportes}
          </p>

          <p>
            <strong>Mantenimiento:</strong> {loteActivo.mantenimiento}
          </p>

          {loteActivo.mesesAdeudo > 0 && (
            <p className="text-red-500">
              <strong>Meses adeudo:</strong> {loteActivo.mesesAdeudo}
            </p>
          )}

          {/*loteActivo.alerta && (
            <p className="text-yellow-600 mt-1">
              ⚠ {loteActivo.alerta}
            </p>
          )*/}
        </div>
      )}

    </div>
  );
}
