import { useState, useEffect } from "react";
import "./css/MapeoDashboard.css";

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
        precio: 500000,
        fondo: 20,
        superficie: 200,
        estado: "disponible",
        puntos: "100,100 200,100 200,180 100,180"
      },
      {
        id: 2,
        numero: 8,
        precio: 550000,
        fondo: 22,
        superficie: 210,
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
    <div className="map-wrapper">

      <div className="map-container">

        <img
          src="https://i.pinimg.com/736x/c2/55/fb/c255fb136d887eeef3d0726d9308e6b1.jpg"
          alt="Plano"
          className="map-image"
        />

        <svg
          viewBox="0 0 1000 600"
          className="map-svg"
        >
          {lotes.map((lote) => (
            <polygon
                key={lote.id}
                points={lote.puntos}
                fill={getColor(lote.estado)}
                stroke="#1f2937"
                strokeWidth="2"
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
    className="tooltip-card"
    style={{
      top: mousePos.y + 15,
      left: mousePos.x + 15
    }}
  >
          <h4>Lote #{loteActivo.numero}</h4>
          <p><strong>Precio:</strong> $500</p>
          <p><strong>Fondo:</strong>50 m</p>
          <p><strong>Superficie:</strong>100m²</p>
          <p><strong>Estado:</strong>activo</p>
        </div>
      )}

    </div>
  );
}
