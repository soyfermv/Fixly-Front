import { useState, useMemo } from "react";
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer
} from "recharts";

// ─── Datos ────────────────────────────────────────────────────────────────────
const finanzasPorAnio = {
  2025: [
    { mes: "Ene", ingresos: 12000, adeudos: 4000 },
    { mes: "Feb", ingresos: 15000, adeudos: 3000 },
    { mes: "Mar", ingresos: 10000, adeudos: 6000 },
    { mes: "Abr", ingresos: 18000, adeudos: 2000 },
    { mes: "May", ingresos: 14000, adeudos: 5000 },
    { mes: "Jun", ingresos: 20000, adeudos: 3000 },
  ],
  2026: [
    { mes: "Ene", ingresos: 22000, adeudos: 2000 },
    { mes: "Feb", ingresos: 17000, adeudos: 4000 },
    { mes: "Mar", ingresos: 21000, adeudos: 3000 },
    { mes: "Abr", ingresos: 16000, adeudos: 5000 },
    { mes: "May", ingresos: 25000, adeudos: 2000 },
    { mes: "Jun", ingresos: 28000, adeudos: 1000 },
  ],
};

const reportesPorAnio = {
  2025: [
    { mes: "Ene", reportes: 12 }, { mes: "Feb", reportes: 8 },
    { mes: "Mar", reportes: 15 }, { mes: "Abr", reportes: 10 },
    { mes: "May", reportes: 18 }, { mes: "Jun", reportes: 9 },
  ],
  2026: [
    { mes: "Ene", reportes: 10 }, { mes: "Feb", reportes: 14 },
    { mes: "Mar", reportes: 11 }, { mes: "Abr", reportes: 16 },
    { mes: "May", reportes: 9  }, { mes: "Jun", reportes: 13 },
  ],
};

const estadoReportes = [
  { name: "Abiertos",   value: 12 },
  { name: "En proceso", value: 8  },
  { name: "Cerrados",   value: 30 },
];

const ESTADO_COLORS = {
  Abiertos:   { fill: "#FEE2E2", text: "#991B1B" },
  "En proceso": { fill: "#FEF3C7", text: "#92400E" },
  Cerrados:   { fill: "#DCFCE7", text: "#166534" },
};

const PIE_FILLS = ["#F09595", "#EF9F27", "#5DCAA5"];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n) => `$${n.toLocaleString("es-MX")}`;
const avg = (arr, key) =>
  Math.round(arr.reduce((s, r) => s + r[key], 0) / arr.length);

function formatYAxis(value) {
  if (value >= 1000) return `$${value / 1000}k`;
  return value;
}

// ─── Sub-componentes ──────────────────────────────────────────────────────────

// Selector de año como pills (sin dropdown nativo)
function YearSelector({ anio, onChange }) {
  return (
    <div className="flex border border-gray-200 rounded-full overflow-hidden text-xs">
      {[2025, 2026].map((y) => (
        <button
          key={y}
          onClick={() => onChange(y)}
          className={`px-4 py-1.5 transition-colors ${
            anio === y
              ? "bg-[#1632A6] text-white"
              : "text-gray-500 hover:bg-gray-50"
          }`}
        >
          {y}
        </button>
      ))}
    </div>
  );
}

// Tarjeta de métrica resumen
function MetricCard({ label, value, sub, accentColor }) {
  return (
    <div className="bg-gray-50 rounded-xl px-4 py-3">
      <div
        className="w-6 h-0.5 rounded-full mb-2"
        style={{ backgroundColor: accentColor }}
      />
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="text-xl font-semibold" style={{ color: accentColor }}>
        {value}
      </p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  );
}

// Leyenda personalizada para las gráficas
function Legend({ items }) {
  return (
    <div className="flex flex-wrap gap-3 mb-3">
      {items.map(({ label, color }) => (
        <span key={label} className="flex items-center gap-1.5 text-xs text-gray-500">
          <span
            className="w-2 h-2 rounded-sm flex-shrink-0"
            style={{ backgroundColor: color }}
          />
          {label}
        </span>
      ))}
    </div>
  );
}

// Wrapper de cada gráfica
function ChartCard({ title, legend, children }) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-sm font-medium text-gray-700">{title}</h3>
      </div>
      {legend && <Legend items={legend} />}
      {children}
    </div>
  );
}

// Tooltip personalizado (mismo estilo para todas las gráficas)
function CustomTooltip({ active, payload, label, formatter }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 shadow-md rounded-lg px-3 py-2 text-xs">
      {label && <p className="text-gray-400 mb-1">{label}</p>}
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.fill || p.color }} className="font-medium">
          {p.name}: {formatter ? formatter(p.value) : p.value}
        </p>
      ))}
    </div>
  );
}

// ─── Componente principal ─────────────────────────────────────────────────────
export default function GraficasDashboard() {
  const [anio, setAnio] = useState(2025);

  const finanzas = finanzasPorAnio[anio];
  const reportes  = reportesPorAnio[anio];

  const totalIngresos   = useMemo(() => finanzas.reduce((s, r) => s + r.ingresos, 0), [finanzas]);
  const totalAdeudos    = useMemo(() => finanzas.reduce((s, r) => s + r.adeudos, 0), [finanzas]);
  const totalReportes   = useMemo(() => reportes.reduce((s, r) => s + r.reportes, 0), [reportes]);
  const tasaCobranza    = useMemo(
    () => Math.round((totalIngresos / (totalIngresos + totalAdeudos)) * 100),
    [totalIngresos, totalAdeudos]
  );

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-gray-800">
          Dashboard del fraccionamiento
        </h2>
        <YearSelector anio={anio} onChange={setAnio} />
      </div>

      {/* Métricas resumen */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <MetricCard
          label="Ingresos totales"
          value={fmt(totalIngresos)}
          sub={`${fmt(avg(finanzas, "ingresos"))} promedio`}
          accentColor="#1D9E75"
        />
        <MetricCard
          label="Adeudos totales"
          value={fmt(totalAdeudos)}
          sub={`${fmt(avg(finanzas, "adeudos"))} promedio`}
          accentColor="#E24B4A"
        />
        <MetricCard
          label="Reportes emitidos"
          value={totalReportes}
          sub={`${Math.round(totalReportes / reportes.length)} promedio mensual`}
          accentColor="#1632A6"
        />
        <MetricCard
          label="Tasa de cobranza"
          value={`${tasaCobranza}%`}
          sub="ingresos / (ing. + adeudos)"
          accentColor="#EF9F27"
        />
      </div>

      {/* Gráficas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        {/* Ingresos vs Adeudos */}
        <ChartCard
          title="Ingresos vs adeudos"
          legend={[
            { label: "Ingresos", color: "#5DCAA5" },
            { label: "Adeudos",  color: "#F09595" },
          ]}
        >
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={finanzas} barSize={10}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis dataKey="mes" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={formatYAxis} tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip formatter={fmt} />} />
              <Bar dataKey="ingresos" name="Ingresos" fill="#5DCAA5" radius={[3, 3, 0, 0]} />
              <Bar dataKey="adeudos"  name="Adeudos"  fill="#F09595" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Estado de reportes — donut */}
        <ChartCard
          title="Estado de reportes"
          legend={estadoReportes.map((e, i) => ({
            label: `${e.name} (${e.value})`,
            color: PIE_FILLS[i],
          }))}
        >
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={estadoReportes}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
              >
                {estadoReportes.map((_, i) => (
                  <Cell key={i} fill={PIE_FILLS[i]} stroke="none" />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Reportes por mes */}
        <ChartCard
          title="Reportes por mes"
          legend={[{ label: "Reportes", color: "#85B7EB" }]}
        >
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={reportes} barSize={14}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis dataKey="mes" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="reportes" name="Reportes" fill="#85B7EB" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

      </div>
    </div>
  );
}
