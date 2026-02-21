import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import "./css/GraficasDashboard.css";
const dataPorAnio = {
  2025: [
    { mes: "Ene", total: 12 },
    { mes: "Feb", total: 18 },
    { mes: "Mar", total: 9 },
    { mes: "Abr", total: 22 },
    { mes: "May", total: 15 },
    { mes: "Jun", total: 30 }
  ],
  2026: [
    { mes: "Ene", total: 25 },
    { mes: "Feb", total: 10 },
    { mes: "Mar", total: 19 },
    { mes: "Abr", total: 14 },
    { mes: "May", total: 28 },
    { mes: "Jun", total: 35 }
  ]
};

function GraficasDashboard() {
  const [anio, setAnio] = useState(2025);

  const datos = dataPorAnio[anio];
  const totalAnual = datos.reduce((acc, item) => acc + item.total, 0);

  return (
    <div className="reporte-card">
      <div className="reporte-header">
        <h2> Reportes por Mes</h2>

        <select
          value={anio}
          onChange={(e) => setAnio(Number(e.target.value))}
          className="reporte-select"
        >
          <option value={2025}>2025</option>
          <option value={2026}>2026</option>
        </select>
      </div>

      <p className="reporte-total">
        Total anual: {totalAnual}
      </p>

      <div className="reporte-chart">
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={datos}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="mes" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="total" fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default GraficasDashboard;