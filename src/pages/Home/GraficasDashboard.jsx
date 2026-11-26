import { useState, useMemo, useEffect } from "react";
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer
} from "recharts";
import {
  getDashboard,
  getDashboardRankings,
  getDashboardMetricasAvanzadas
} from "../../services/authServiceTemp.js";

// ─── Constantes ──────────────────────────────────────────────────────────────
const PIE_FILLS = ["#F09595", "#EF9F27", "#5DCAA5"];
const RANKING_CONCEPTOS_FILLS = ["#1632A6", "#3B5BDB", "#748FFC"];
const RANKING_REPORTES_FILLS = ["#1D9E75", "#5DCAA5", "#8CE99A", "#B2F2BB", "#D3F9D8"];
const ANTIGUEDAD_FILLS = ["#FCD34D", "#FB923C", "#F87171", "#DC2626"];

const MESES_OPCIONES = [
  { value: "todos", label: "Todos los meses" },
  { value: "1", label: "Enero" },
  { value: "2", label: "Febrero" },
  { value: "3", label: "Marzo" },
  { value: "4", label: "Abril" },
  { value: "5", label: "Mayo" },
  { value: "6", label: "Junio" },
  { value: "7", label: "Julio" },
  { value: "8", label: "Agosto" },
  { value: "9", label: "Septiembre" },
  { value: "10", label: "Octubre" },
  { value: "11", label: "Noviembre" },
  { value: "12", label: "Diciembre" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n) => `$${Number(n || 0).toLocaleString("es-MX")}`;
const avg = (arr, key) =>
  arr.length > 0 ? Math.round((arr.reduce((s, r) => s + r[key], 0) / arr.length) * 100) / 100 : 0;

function formatYAxis(value) {
  if (value >= 1000) return `$${value / 1000}k`;
  return value;
}

// ─── Sub-componentes ──────────────────────────────────────────────────────────

// Filtro global unificado (Año + Mes)
function GlobalFilterBar({ anio, mes, onAnioChange, onMesChange, disabled }) {
  const currentYear = new Date().getFullYear();
  const prevYear = currentYear - 1;

  const yearOptions = [
    { id: String(currentYear), label: `Este año (${currentYear})` },
    { id: String(prevYear), label: `Año anterior (${prevYear})` },
    { id: "todos", label: "Todos los años (Histórico)" },
  ];

  const handleSelectYear = (nuevoAnio) => {
    onAnioChange(nuevoAnio);
    if (nuevoAnio === "todos") {
      onMesChange("todos");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Selector de Año / Histórico en Pills */}
      <div className="flex border border-gray-200 rounded-full overflow-hidden text-xs bg-white">
        {yearOptions.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => handleSelectYear(opt.id)}
            disabled={disabled}
            className={`px-3.5 py-1.5 transition-colors cursor-pointer ${
              anio === opt.id
                ? "bg-[#1632A6] text-white font-medium"
                : "text-gray-600 hover:bg-gray-50"
            } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Selector de Mes (se habilita cuando se elige un año específico) */}
      {anio !== "todos" && (
        <select
          value={mes}
          onChange={(e) => onMesChange(e.target.value)}
          disabled={disabled}
          className="border border-gray-200 rounded-full px-3.5 py-1.5 text-xs text-gray-700 bg-white focus:outline-none focus:border-[#1632A6] transition-colors cursor-pointer disabled:opacity-50"
        >
          {MESES_OPCIONES.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
      )}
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
    <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <h3 className="text-sm font-medium text-gray-700">{title}</h3>
        </div>
        {legend && <Legend items={legend} />}
      </div>
      {loading ? (
        <div className="h-[220px] flex items-center justify-center">
          <div className="animate-pulse text-gray-300 text-xs">Cargando...</div>
        </div>
      ) : (
        children
      )}
    </div>
  );
}

// Tooltip personalizado estándar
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

// Tooltip personalizado con detalle de lotes para Antigüedad de Adeudos
function AntiguedadTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;

  const item = payload[0].payload;
  const lotes = item.lotes || [];
  const lotesVisibles = lotes.slice(0, 8);
  const restantes = lotes.length - lotesVisibles.length;

  return (
    <div className="bg-white border border-gray-100 shadow-lg rounded-lg px-3 py-2.5 text-xs max-w-[220px]">
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="font-semibold text-gray-800">{item.rango}</span>
        <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-50 text-red-600 font-medium">
          {item.nivel}
        </span>
      </div>

      <p className="text-red-600 font-semibold mb-1.5">
        Adeudo: {fmt(item.monto)}
      </p>

      {lotes.length > 0 ? (
        <div className="border-t border-gray-100 pt-1.5">
          <p className="text-[10px] text-gray-400 mb-1">
            Lotes en este rango ({lotes.length}):
          </p>
          <div className="flex flex-wrap gap-1">
            {lotesVisibles.map((lote) => (
              <span
                key={lote}
                className="px-1.5 py-0.5 bg-gray-100 text-gray-700 rounded text-[10px] font-medium"
              >
                {lote}
              </span>
            ))}
            {restantes > 0 && (
              <span className="px-1.5 py-0.5 bg-gray-50 text-gray-400 rounded text-[10px]">
                +{restantes} más
              </span>
            )}
          </div>
        </div>
      ) : (
        <p className="text-[10px] text-gray-400">Sin lotes en este rango</p>
      )}
    </div>
  );
}

// Estado de error
function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center h-64">
      <div className="text-red-500 mb-2">Error al cargar el dashboard</div>
      <div className="text-sm text-gray-400">{message}</div>
      <button type="button" onClick={onRetry} className="mt-4 rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-[#1632A6]">Reintentar</button>
    </div>
  );
}

// ─── Componente principal ─────────────────────────────────────────────────────
export default function GraficasDashboard() {
  const [anio, setAnio] = useState(String(new Date().getFullYear()));
  const [mes, setMes] = useState("todos");
  // Cada periodo mantiene sus propios resultados; cambiar el filtro descarta los anteriores.
  return <DashboardPeriodo key={`${anio}-${mes}`} anio={anio} mes={mes} setAnio={setAnio} setMes={setMes} />;
}

function DashboardPeriodo({ anio, mes, setAnio, setMes }) {
  const [revision, setRevision] = useState(0);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [rankings, setRankings] = useState({
    topConceptos: [],
    topReportes: [],
    mesesMasIngresos: [],
  });
  const [loadingRankings, setLoadingRankings] = useState(true);

  const [avanzadas, setAvanzadas] = useState({
    tiempoResolucion: [],
    composicionIngresos: [],
    antiguedadAdeudos: [],
  });
  const [loadingAvanzadas, setLoadingAvanzadas] = useState(true);

  // Etiqueta descriptiva del periodo activo para títulos dinámicos
  const etiquetaPeriodo = useMemo(() => {
    if (anio === "todos") return "Histórico";
    if (mes === "todos") return anio;
    const mesObj = MESES_OPCIONES.find((m) => m.value === mes);
    return `${mesObj ? mesObj.label : ""} ${anio}`;
  }, [anio, mes]);

  // Fetch unificado cuando cambia el filtro global (anio o mes)
  useEffect(() => {
    let activo = true;
    const params = { anio, mes };

    const fetchAll = async () => {
      setLoading(true);
      setLoadingRankings(true);
      setLoadingAvanzadas(true);
      setError(null);

      try {
        const [resMain, resRankings, resAvanzadas] = await Promise.all([
          getDashboard(params),
          getDashboardRankings(params),
          getDashboardMetricasAvanzadas(params),
        ]);

        if (!activo) return;
        setData(resMain.data);
        setRankings(resRankings.data);
        setAvanzadas(resAvanzadas.data);
      } catch (err) {
        if (activo) setError(err.response?.data?.message || err.message || "Error desconocido");
      } finally {
        if (activo) {
          setLoading(false);
          setLoadingRankings(false);
          setLoadingAvanzadas(false);
        }
      }
    };

    fetchAll();
    return () => { activo = false; };
  }, [anio, mes, revision]);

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

  const sufijoPromedio = anio === "todos" ? "anual" : "mensual";

  return (
    <div className="space-y-5">

      {/* Header con Filtro Global Unificado */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-gray-800">
            Dashboard del fraccionamiento
          </h2>
          <p className="text-xs text-gray-400">
            Mostrando métricas de: <span className="font-medium text-gray-600">{etiquetaPeriodo}</span>
          </p>
        </div>
        <GlobalFilterBar
          anio={anio}
          mes={mes}
          onAnioChange={setAnio}
          onMesChange={setMes}
          disabled={loading}
        />
      </div>

      {error ? <ErrorState message={error} onRetry={() => setRevision(valor => valor + 1)} /> : (<>
      {/* Métricas resumen */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <MetricCard
          label="Ingresos totales"
          value={fmt(totalIngresos)}
          sub={finanzas.length > 1 ? `${fmt(avg(finanzas, "ingresos"))} promedio ${sufijoPromedio}` : etiquetaPeriodo}
          accentColor="#1D9E75"
          loading={loading}
        />
        <MetricCard
          label="Adeudos totales"
          value={fmt(totalAdeudos)}
          sub={finanzas.length > 1 ? `${fmt(avg(finanzas, "adeudos"))} promedio ${sufijoPromedio}` : etiquetaPeriodo}
          accentColor="#E24B4A"
          loading={loading}
        />
        <MetricCard
          label="Reportes emitidos"
          value={totalReportes}
          sub={reportes.length > 1 ? `${Math.round(totalReportes / reportes.length)} promedio ${sufijoPromedio}` : etiquetaPeriodo}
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

      {/* Fila 1 de Gráficas */}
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
            <BarChart data={finanzas} barSize={finanzas.length === 1 ? 36 : 10}>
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
            color: PIE_FILLS[i % PIE_FILLS.length],
          }))}
          loading={loading}
        >
          {estadoReportes.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-xs text-gray-400">
              Sin reportes en {etiquetaPeriodo}
            </div>
          ) : (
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
                    <Cell key={i} fill={PIE_FILLS[i % PIE_FILLS.length]} stroke="none" />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        {/* Reportes por periodo */}
        <ChartCard
          title={anio === "todos" ? "Reportes por año" : "Reportes por mes"}
          legend={[{ label: "Reportes", color: "#85B7EB" }]}
          loading={loading}
        >
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={reportes} barSize={reportes.length === 1 ? 40 : 14}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis dataKey="mes" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="reportes" name="Reportes" fill="#85B7EB" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

      </div>

      {/* Fila 2 de Gráficas (Rankings Analíticos sin filtros individuales) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        {/* Top 3 Conceptos que generan más ingresos */}
        <ChartCard
          title="Conceptos que generan más ingresos"
          loading={loadingRankings}
        >
          {rankings.topConceptos.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-xs text-gray-400">
              Sin ingresos en {etiquetaPeriodo}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={rankings.topConceptos}
                layout="vertical"
                barSize={20}
                margin={{ left: 5, right: 15 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                <XAxis
                  type="number"
                  tickFormatter={formatYAxis}
                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="concepto"
                  width={95}
                  tick={{ fontSize: 11, fill: "#4b5563" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip formatter={fmt} />} />
                <Bar dataKey="total" name="Recaudado" radius={[0, 4, 4, 0]}>
                  {rankings.topConceptos.map((_, i) => (
                    <Cell key={i} fill={RANKING_CONCEPTOS_FILLS[i % RANKING_CONCEPTOS_FILLS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        {/* Top Tipos de reporte con más incidencias */}
        <ChartCard
          title="Reportes más frecuentes"
          loading={loadingRankings}
        >
          {rankings.topReportes.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-xs text-gray-400">
              Sin reportes en {etiquetaPeriodo}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={rankings.topReportes}
                layout="vertical"
                barSize={18}
                margin={{ left: 5, right: 15 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="tipo"
                  width={95}
                  tick={{ fontSize: 11, fill: "#4b5563" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="total" name="Reportes" radius={[0, 4, 4, 0]}>
                  {rankings.topReportes.map((_, i) => (
                    <Cell key={i} fill={RANKING_REPORTES_FILLS[i % RANKING_REPORTES_FILLS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        {/* Meses con más ingresos */}
        <ChartCard
          title={`Meses con más ingresos (${anio === "todos" ? "Histórico" : anio})`}
          legend={[{ label: "Recaudación", color: "#5DCAA5" }]}
          loading={loadingRankings}
        >
          {rankings.mesesMasIngresos.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-xs text-gray-400">
              Sin ingresos registrados
            </div>
          ) : (
            <div className="h-[220px] overflow-y-auto pr-1 space-y-3 pt-1">
              {rankings.mesesMasIngresos.map((item, idx) => {
                const maxVal = rankings.mesesMasIngresos[0]?.total || 1;
                const pct = Math.round((item.total / maxVal) * 100);

                return (
                  <div key={item.mes} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-700 font-medium flex items-center gap-2">
                        <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-gray-100 text-[#1632A6] font-semibold text-[10px]">
                          {idx + 1}
                        </span>
                        {item.mes}
                      </span>
                      <span className="font-semibold text-gray-800">{fmt(item.total)}</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-[#5DCAA5] h-1.5 rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ChartCard>

      </div>

      {/* Fila 3 de Gráficas (Métricas Operativas y de Cartera) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        {/* 1. Tiempo promedio de resolución de reportes */}
        <ChartCard
          title="Tiempo de resolución (horas)"
          legend={[{ label: "Promedio en horas", color: "#EF9F27" }]}
          loading={loadingAvanzadas}
        >
          {avanzadas.tiempoResolucion.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-xs text-gray-400">
              Sin reportes resueltos en {etiquetaPeriodo}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={avanzadas.tiempoResolucion}
                layout="vertical"
                barSize={18}
                margin={{ left: 5, right: 15 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="tipo"
                  width={95}
                  tick={{ fontSize: 11, fill: "#4b5563" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip formatter={(v) => `${v} hrs`} />} />
                <Bar dataKey="horas" name="Tiempo" fill="#EF9F27" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        {/* 2. Composición de ingresos: Cargos normales vs Recargos */}
        <ChartCard
          title="Ingresos: Base vs Recargos"
          legend={[
            { label: "Cargo normal", color: "#1632A6" },
            { label: "Recargos",     color: "#F09595" },
          ]}
          loading={loadingAvanzadas}
        >
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={avanzadas.composicionIngresos} barSize={avanzadas.composicionIngresos.length === 1 ? 36 : 12}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis dataKey="mes" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={formatYAxis} tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip formatter={fmt} />} />
              <Bar dataKey="normal"   name="Cargo normal" stackId="a" fill="#1632A6" radius={[0, 0, 0, 0]} />
              <Bar dataKey="recargos" name="Recargos"     stackId="a" fill="#F09595" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 3. Antigüedad de adeudos (Morosidad con detalle de lotes) */}
        <ChartCard
          title="Antigüedad de adeudos"
          legend={[
            { label: "Reciente (1-30d)", color: "#FCD34D" },
            { label: "Crítico (+90d)",  color: "#DC2626" },
          ]}
          loading={loadingAvanzadas}
        >
          {avanzadas.antiguedadAdeudos.every((b) => b.monto === 0) ? (
            <div className="h-[220px] flex items-center justify-center text-xs text-gray-400">
              Sin cartera vencida en {etiquetaPeriodo}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={avanzadas.antiguedadAdeudos} barSize={24}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis dataKey="rango" tick={{ fontSize: 11, fill: "#4b5563" }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={formatYAxis} tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
                <Tooltip content={<AntiguedadTooltip />} />
                <Bar dataKey="monto" name="Adeudo" radius={[4, 4, 0, 0]}>
                  {avanzadas.antiguedadAdeudos.map((_, i) => (
                    <Cell
                      key={i}
                      fill={ANTIGUEDAD_FILLS[i % ANTIGUEDAD_FILLS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

      </div>

      </>)}

    </div>
  );
}