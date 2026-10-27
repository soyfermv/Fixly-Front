import { useState, useMemo, useEffect } from "react";
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer
} from "recharts";
import { getDashboard } from "../../services/authServiceTemp.js"; // ajusta la ruta según tu estructura
import MetabaseDashboard from "../../components/ViewPrincipal/MetabaseDashboard";
// ─── Constantes ──────────────────────────────────────────────────────────────
const ESTADO_COLORS = {
  abierto:     { fill: "#FEE2E2", text: "#991B1B" },
  "en proceso": { fill: "#FEF3C7", text: "#92400E" },
  cerrado:     { fill: "#DCFCE7", text: "#166534" },
};

const PIE_FILLS = ["#F09595", "#EF9F27", "#5DCAA5"];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n) => `$${n.toLocaleString("es-MX")}`;
const avg = (arr, key) =>
  arr.length > 0 ? Math.round(arr.reduce((s, r) => s + r[key], 0) / arr.length) : 0;

function formatYAxis(value) {
  if (value >= 1000) return `$${value / 1000}k`;
  return value;
}

// ─── Sub-componentes ──────────────────────────────────────────────────────────

// Selector de año como pills
function YearSelector({ anio, onChange, disabled }) {
  return (
    <div className="flex border border-gray-200 rounded-full overflow-hidden text-xs">
      {[2025, 2026].map((y) => (
        <button
          key={y}
          onClick={() => onChange(y)}
          disabled={disabled}
          className={`px-4 py-1.5 transition-colors ${
            anio === y
              ? "bg-[#1632A6] text-white"
              : "text-gray-500 hover:bg-gray-50"
          } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {y}
        </button>
      ))}
    </div>
  );
}

// Tarjeta de métrica resumen
function MetricCard({ label, value, sub, accentColor, loading }) {
  return (
    <div className="bg-gray-50 rounded-xl px-4 py-3">
      <div
        className="w-6 h-0.5 rounded-full mb-2"
        style={{ backgroundColor: accentColor }}
      />
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      {loading ? (
        <div className="h-7 bg-gray-200 rounded animate-pulse w-24" />
      ) : (
        <p className="text-xl font-semibold" style={{ color: accentColor }}>
          {value}
        </p>
      )}
      {loading ? (
        <div className="h-3 bg-gray-200 rounded animate-pulse w-16 mt-0.5" />
      ) : (
        sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
      )}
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
function ChartCard({ title, legend, children, loading }) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-sm font-medium text-gray-700">{title}</h3>
      </div>
      {legend && <Legend items={legend} />}
      {loading ? (
        <div className="h-[220px] flex items-center justify-center">
          <div className="animate-pulse text-gray-300">Cargando...</div>
        </div>
      ) : (
        children
      )}
    </div>
  );
}

// Tooltip personalizado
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

// Estado de error
function ErrorState({ message }) {
  return (
    <div className="flex flex-col items-center justify-center h-64">
      <div className="text-red-500 mb-2">Error al cargar el dashboard</div>
      <div className="text-sm text-gray-400">{message}</div>
    </div>
  );
}

// Estado vacío
function EmptyState() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="text-gray-400">No hay datos disponibles para este año</div>
    </div>
  );
}

// ─── Componente principal ─────────────────────────────────────────────────────
export default function GraficasDashboard() {
  const [anio, setAnio] = useState(2026);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showMetabaseModal, setShowMetabaseModal] = useState(false);

  // Fetch data cuando cambia el año
  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const response = await getDashboard(anio);
        setData(response.data);
      } catch (err) {
        setError(err.response?.data?.message || err.message || "Error desconocido");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [anio]);

  // Extraer datos del response
  const finanzas = data?.finanzas || [];
  const reportes = useMemo(() => data?.reportes || [], [data?.reportes]);
  const estadoReportes = data?.estadoReportes || [];
  const resumen = data?.resumen || {};

  // Métricas calculadas
  const totalIngresos = resumen.total_ingresos || 0;
  const totalAdeudos = resumen.total_adeudos || 0;
  
  const totalReportes = useMemo(
    () => reportes.reduce((s, r) => s + r.reportes, 0),
    [reportes]
  );

  const tasaCobranza = useMemo(() => {
    const total = totalIngresos + totalAdeudos;
    return total > 0 ? Math.round((totalIngresos / total) * 100) : 0;
  }, [totalIngresos, totalAdeudos]);

  // Estado de error sin data
  if (error && !data) return <ErrorState message={error} />;

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-gray-800">
          Dashboard del fraccionamiento
        </h2>
        
        <div className="flex items-center gap-3">
          <YearSelector anio={anio} onChange={setAnio} disabled={loading} />
          
          {/* Botón Metabase */}
          <button
            onClick={() => setShowMetabaseModal(true)}
            className="px-4 py-1.5 text-xs font-medium text-white bg-[#1632A6] hover:bg-[#112680] rounded-full transition-colors shadow-sm"
          >
            Dashboard Metabase
          </button>
        </div>
      </div>

      {/* Métricas resumen */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <MetricCard
          label="Ingresos totales"
          value={fmt(totalIngresos)}
          sub={finanzas.length > 0 ? `${fmt(avg(finanzas, "ingresos"))} promedio` : ''}
          accentColor="#1D9E75"
          loading={loading}
        />
        <MetricCard
          label="Adeudos totales"
          value={fmt(totalAdeudos)}
          sub={finanzas.length > 0 ? `${fmt(avg(finanzas, "adeudos"))} promedio` : ''}
          accentColor="#E24B4A"
          loading={loading}
        />
        <MetricCard
          label="Reportes emitidos"
          value={totalReportes}
          sub={reportes.length > 0 ? `${Math.round(totalReportes / reportes.length)} promedio mensual` : ''}
          accentColor="#1632A6"
          loading={loading}
        />
        <MetricCard
          label="Tasa de cobranza"
          value={`${tasaCobranza}%`}
          sub="ingresos / (ing. + adeudos)"
          accentColor="#EF9F27"
          loading={loading}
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
          loading={loading}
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
          loading={loading}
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
          loading={loading}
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

      {/* Modal Metabase */}
      {showMetabaseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-6xl h-[85vh] flex flex-col overflow-hidden shadow-2xl relative">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-800">
                Dashboard de Metabase
              </h3>
              <button
                onClick={() => setShowMetabaseModal(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition-colors text-xl font-bold"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 p-4 overflow-y-auto">
              <MetabaseDashboard />
            </div>

          </div>
        </div>
      )}

    </div>
  );
}