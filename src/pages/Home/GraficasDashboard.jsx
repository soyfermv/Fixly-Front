import { useState, useMemo, useEffect } from "react";
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer
} from "recharts";

import { getDashboard } from "../../services/authServiceTemp";

// 🔥 Colores por estado (correcto)
const ESTADO_COLOR_MAP = {
  abierto: "#EF4444",
  en_proceso: "#F59E0B",
  resuelto: "#3B82F6",
  cerrado: "#22C55E",
  cancelado: "#6B7280",
};

// 🧠 Formato bonito para UI
const formatEstado = (estado) => {
  switch (estado) {
    case "abierto": return "Abierto";
    case "en_proceso": return "En proceso";
    case "resuelto": return "Resuelto";
    case "cerrado": return "Cerrado";
    case "cancelado": return "Cancelado";
    default: return estado;
  }
};

// ─── Helpers ────────────────────────────────────────────────────────
const fmt = (n) => `$${(n || 0).toLocaleString("es-MX")}`;
const avg = (arr, key) =>
  arr.length
    ? Math.round(arr.reduce((s, r) => s + (r[key] || 0), 0) / arr.length)
    : 0;

function formatYAxis(value) {
  if (value >= 1000) return `$${value / 1000}k`;
  return value;
}

// ─── Sub-componentes ────────────────────────────────────────────────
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

// ─── Componente principal ───────────────────────────────────────────
export default function GraficasDashboard() {
  const [anio, setAnio] = useState(2025);

  const [finanzas, setFinanzas] = useState([]);
  const [reportes, setReportes] = useState([]);
  const [estadoReportes, setEstadoReportes] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🔥 Fetch automático
  useEffect(() => {
    let interval;

    const fetchData = async () => {
      try {
        const res = await getDashboard(anio);
        const data = res.data;

        setFinanzas(data.finanzas || []);
        setReportes(data.reportes || []);
        setEstadoReportes(data.estadoReportes || []);
      } catch (error) {
        console.error("Error dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    interval = setInterval(fetchData, 15000);

    return () => clearInterval(interval);
  }, [anio]);

  // ─── Cálculos ─────────────────────────────────────────────────────
  const totalIngresos = useMemo(
    () => finanzas.reduce((s, r) => s + (r.ingresos || 0), 0),
    [finanzas]
  );

  const totalAdeudos = useMemo(
    () => finanzas.reduce((s, r) => s + (r.adeudos || 0), 0),
    [finanzas]
  );

  const totalReportes = useMemo(
    () => reportes.reduce((s, r) => s + (r.reportes || 0), 0),
    [reportes]
  );

  const tasaCobranza = useMemo(() => {
    const total = totalIngresos + totalAdeudos;
    return total ? Math.round((totalIngresos / total) * 100) : 0;
  }, [totalIngresos, totalAdeudos]);

  // ─── Skeleton ─────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="h-5 w-48 bg-gray-200 rounded" />
          <div className="h-8 w-32 bg-gray-200 rounded-full" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-gray-50 rounded-xl px-4 py-3 space-y-2">
              <div className="w-6 h-1 bg-gray-200 rounded" />
              <div className="h-3 w-24 bg-gray-200 rounded" />
              <div className="h-5 w-20 bg-gray-300 rounded" />
              <div className="h-3 w-16 bg-gray-200 rounded" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white border rounded-xl p-4 space-y-3">
              <div className="h-4 w-32 bg-gray-200 rounded" />
              <div className="h-[220px] bg-gray-100 rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ─── Render ───────────────────────────────────────────────────────
  return (
    <div className="space-y-5">

      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-gray-800">
          Dashboard del fraccionamiento
        </h2>
        <YearSelector anio={anio} onChange={setAnio} />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <MetricCard label="Ingresos totales" value={fmt(totalIngresos)}  accentColor="#1D9E75" />
        <MetricCard label="Adeudos totales" value={fmt(totalAdeudos)} accentColor="#E24B4A" />
        <MetricCard label="Reportes emitidos" value={totalReportes}  accentColor="#1632A6" />
        <MetricCard label="Tasa de cobranza" value={`${tasaCobranza}%`}  accentColor="#EF9F27" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        <ChartCard
          title="Ingresos vs adeudos"
          legend={[
            { label: "Ingresos", color: "#5DCAA5" },
            { label: "Adeudos", color: "#F09595" },
          ]}
        >
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={finanzas}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="mes" />
              <YAxis tickFormatter={formatYAxis} />
              <Tooltip content={<CustomTooltip formatter={fmt} />} />
              <Bar dataKey="ingresos" fill="#5DCAA5" />
              <Bar dataKey="adeudos" fill="#F09595" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Estado de reportes — donut */}
        <ChartCard
          title="Estado de reportes"
          legend={estadoReportes.map((e) => ({
            label: `${formatEstado(e.name)} (${e.value})`,
            color: ESTADO_COLOR_MAP[e.name] || "#D1D5DB",
          }))}
        >
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={estadoReportes} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85}>
                {estadoReportes.map((e, i) => (
                  <Cell key={i} fill={ESTADO_COLOR_MAP[e.name] || "#D1D5DB"} />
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