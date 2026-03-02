import { useState } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";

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

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#6366f1", "#14b8a6"];

function GraficasDashboard() {
  const [anio, setAnio] = useState(2025);

  const datos = dataPorAnio[anio];
  const totalAnual = datos.reduce((acc, item) => acc + item.total, 0);

  return (
    <div>

      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Reportes por Mes</h2>

        <select
          value={anio}
          onChange={(e) => setAnio(Number(e.target.value))}
          className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value={2025}>2025</option>
          <option value={2026}>2026</option>
        </select>
      </div>

      <p className="text-gray-600 mb-6">
        Total anual: <span className="font-semibold">{totalAnual}</span>
      </p>

      {/* Graficas */}
      <div className="grid grid-cols-3 gap-6">

        {/* BARCHART */}
        <div className="bg-gray-50 rounded-xl p-4 shadow-sm">
          <h3 className="text-lg font-semibold mb-4">Reportes por mes</h3>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={datos}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="mes" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="total" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* LINECHART */}
        <div className="bg-gray-50 rounded-xl p-4 shadow-sm">
          <h3 className="text-lg font-semibold mb-4">Tendencia de reportes</h3>

          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={datos}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="mes" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="total" stroke="#10b981" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* PIECHART */}
        <div className="bg-gray-50 rounded-xl p-4 shadow-sm">
          <h3 className="text-lg font-semibold mb-4">Distribución mensual</h3>

          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={datos}
                dataKey="total"
                nameKey="mes"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {datos.map((entry, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

      </div>
    </div>
  );
}

export default GraficasDashboard;