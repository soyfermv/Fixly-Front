import { useState, useEffect } from "react";

// ─── HELPERS ────────────────────────────────────────────────
function getLoteStyle(lote) {
  if (lote.reportes >= 4)
    return { fill: "rgba(239,68,68,0.55)", stroke: "#ef4444", pulse: true,  label: "Crítico",     labelBg: "bg-red-100",    labelText: "text-red-600"    };
  if (lote.mesesAdeudo > 0 && lote.reportes > 0)
    return { fill: "rgba(249,115,22,0.55)", stroke: "#f97316", pulse: false, label: "Atención",    labelBg: "bg-orange-100", labelText: "text-orange-600" };
  if (lote.mesesAdeudo > 0)
    return { fill: "rgba(234,179,8,0.55)",  stroke: "#eab308", pulse: false, label: "Adeudo",      labelBg: "bg-yellow-100", labelText: "text-yellow-700" };
  if (lote.estado === "disponible")
    return { fill: "rgba(34,197,94,0.45)",  stroke: "#22c55e", pulse: false, label: "Disponible",  labelBg: "bg-green-100",  labelText: "text-green-700"  };
  if (lote.reportes > 0)
    return { fill: "rgba(59,130,246,0.45)", stroke: "#3b82f6", pulse: false, label: "Con reporte", labelBg: "bg-blue-100",   labelText: "text-blue-700"   };
  return   { fill: "rgba(34,197,94,0.35)",  stroke: "#22c55e", pulse: false, label: "OK",          labelBg: "bg-green-100",  labelText: "text-green-700"  };
}

function getCentroid(puntos) {
  const pts = puntos.trim().split(" ").map(p => p.split(",").map(Number));
  const x = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const y = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  return { x, y };
}

// ─── TOOLTIP ────────────────────────────────────────────────
function Tooltip({ lote, mousePos }) {
  if (!lote) return null;
  const s = getLoteStyle(lote);
  let left = mousePos.x + 18;
  let top  = mousePos.y - 10;
  if (typeof window !== "undefined" && left + 260 > window.innerWidth) left = mousePos.x - 270;

  return (
    <div className="fixed z-50 pointer-events-none min-w-[230px] bg-white rounded-2xl shadow-2xl p-4"
      style={{ top, left, border: `1.5px solid ${s.stroke}` }}>
      <div className="flex justify-between items-start mb-3">
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Lote #{lote.numero}</p>
          <p className="text-[15px] font-extrabold text-slate-900 mt-0.5">{lote.propietario ?? "Sin propietario"}</p>
        </div>
        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${s.labelBg} ${s.labelText}`}>{s.label}</span>
      </div>
      <div className="flex flex-col gap-1.5 text-[12px]">
        <div className="flex justify-between">
          <span className="text-slate-500">🏠 Estado</span>
          <span className="font-bold text-slate-800">{lote.estadoCasa ?? "—"}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">🔧 Reportes activos</span>
          <span className={`font-bold ${lote.reportes >= 4 ? "text-red-500" : lote.reportes > 0 ? "text-blue-500" : "text-green-600"}`}>{lote.reportes}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">🔨 Mantenimiento</span>
          <span className={`font-bold ${lote.mantenimiento === "Adeudo" ? "text-amber-500" : "text-green-600"}`}>{lote.mantenimiento ?? "—"}</span>
        </div>
        {lote.mesesAdeudo > 0 && (
          <div className="flex justify-between">
            <span className="text-slate-500">💳 Meses adeudo</span>
            <span className="font-bold text-red-500">{lote.mesesAdeudo} mes{lote.mesesAdeudo > 1 ? "es" : ""}</span>
          </div>
        )}
        {lote.alerta && (
          <div className="mt-1.5 px-3 py-2 rounded-lg bg-yellow-50 border border-yellow-200 text-yellow-800 text-[11px] font-semibold">⚠️ {lote.alerta}</div>
        )}
      </div>
      <p className="mt-3 pt-2 border-t border-slate-100 text-[10px] text-slate-400">Clic para ver perfil completo</p>
    </div>
  );
}

// ─── MODAL ──────────────────────────────────────────────────
function LoteModal({ lote, onClose }) {
  if (!lote) return null;
  const s = getLoteStyle(lote);
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl p-7 w-[340px] shadow-2xl" style={{ border: `2px solid ${s.stroke}` }} onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-start mb-5">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Lote #{lote.numero}</p>
            <p className="text-xl font-black text-slate-900 mt-1">{lote.propietario ?? "Sin propietario"}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 cursor-pointer border-0 transition-colors">✕</button>
        </div>
        <div className="grid grid-cols-2 gap-2.5 mb-4">
          {[
            { icon: "🔧", label: "Reportes",      value: lote.reportes,             cls: lote.reportes >= 4 ? "text-red-500" : lote.reportes > 0 ? "text-blue-500" : "text-green-600" },
            { icon: "💳", label: "Meses adeudo",  value: lote.mesesAdeudo,          cls: lote.mesesAdeudo > 0 ? "text-red-500" : "text-green-600" },
            { icon: "🏠", label: "Estado casa",   value: lote.estadoCasa ?? "—",    cls: "text-slate-800" },
            { icon: "🔨", label: "Mantenimiento", value: lote.mantenimiento ?? "—", cls: lote.mantenimiento === "Adeudo" ? "text-amber-500" : "text-green-600" },
          ].map(item => (
            <div key={item.label} className="bg-slate-50 rounded-xl p-3">
              <p className="text-base mb-1">{item.icon}</p>
              <p className={`text-[17px] font-black ${item.cls}`}>{item.value}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">{item.label}</p>
            </div>
          ))}
        </div>
        {lote.alerta && (
          <div className="px-4 py-2.5 rounded-xl mb-4 bg-yellow-50 border border-yellow-200 text-yellow-800 text-[12px] font-semibold">⚠️ Alerta activa: {lote.alerta}</div>
        )}
        <div className="flex gap-2">
          <button className="flex-1 py-2.5 rounded-xl text-[13px] font-bold bg-slate-900 text-white border-0 cursor-pointer hover:bg-slate-700 transition-colors">Ver perfil completo</button>
          <button className="px-4 py-2.5 rounded-xl text-[13px] font-bold bg-slate-100 text-slate-600 border-0 cursor-pointer hover:bg-slate-200 transition-colors">+ Reporte</button>
        </div>
      </div>
    </div>
  );
}

// ─── LEYENDA ─────────────────────────────────────────────────
function Leyenda() {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1.5 px-3 py-2 bg-white/90 rounded-xl backdrop-blur-sm border border-white/60 shadow">
      {[
        { cls: "bg-green-500",  label: "Disponible / OK"  },
        { cls: "bg-blue-500",   label: "Con reportes"     },
        { cls: "bg-yellow-400", label: "Con adeudo"       },
        { cls: "bg-orange-500", label: "Reporte + adeudo" },
        { cls: "bg-red-500",    label: "Crítico"          },
      ].map(item => (
        <div key={item.label} className="flex items-center gap-1.5">
          <div className={`w-2.5 h-2.5 rounded-sm ${item.cls}`} />
          <span className="text-[11px] text-slate-500">{item.label}</span>
        </div>
      ))}
    </div>
  );
}

// ─── MAIN ────────────────────────────────────────────────────
export default function MapeoCard() {
  const [lotes, setLotes]       = useState([]);
  const [hovered, setHovered]   = useState(null);
  const [selected, setSelected] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [filter, setFilter]     = useState("todos");

  useEffect(() => {
    // 👇 Reemplaza con: fetch("/api/lotes")
    setLotes([
      { id: 1, numero: 7,  propietario: "Juan Pérez",    estadoCasa: "Habitada", reportes: 5, mantenimiento: "Al dia", mesesAdeudo: 0, alerta: "Fuga de agua",     estado: "vendido",    puntos: "100,100 200,100 200,180 100,180" },
      { id: 2, numero: 8,  propietario: "María López",   estadoCasa: "Habitada", reportes: 1, mantenimiento: "Adeudo", mesesAdeudo: 3, alerta: null,                estado: "vendido",    puntos: "220,100 320,100 320,180 220,180" },
      { id: 3, numero: 9,  propietario: "Roberto Silva", estadoCasa: "Habitada", reportes: 1, mantenimiento: "Al dia", mesesAdeudo: 0, alerta: null,                estado: "vendido",    puntos: "340,100 440,100 440,180 340,180" },
      { id: 4, numero: 10, propietario: "Ana Torres",    estadoCasa: "Habitada", reportes: 2, mantenimiento: "Adeudo", mesesAdeudo: 2, alerta: null,                estado: "vendido",    puntos: "460,100 560,100 560,180 460,180" },
      { id: 5, numero: 11, propietario: null,            estadoCasa: null,       reportes: 0, mantenimiento: null,     mesesAdeudo: 0, alerta: null,                estado: "disponible", puntos: "100,200 200,200 200,280 100,280" },
      { id: 6, numero: 12, propietario: "Carlos Ríos",   estadoCasa: "Habitada", reportes: 4, mantenimiento: "Al dia", mesesAdeudo: 1, alerta: "Alumbrado fundido", estado: "vendido",    puntos: "220,200 320,200 320,280 220,280" },
      { id: 7, numero: 13, propietario: null,            estadoCasa: null,       reportes: 0, mantenimiento: null,     mesesAdeudo: 0, alerta: null,                estado: "apartado",   puntos: "340,200 440,200 440,280 340,280" },
      { id: 8, numero: 14, propietario: "Diana Reyes",   estadoCasa: "Habitada", reportes: 0, mantenimiento: "Al dia", mesesAdeudo: 1, alerta: null,                estado: "vendido",    puntos: "460,200 560,200 560,280 460,280" },
    ]);
  }, []);

  const filterFns = {
    todos:       () => true,
    criticos:    l => l.reportes >= 4,
    adeudo:      l => l.mesesAdeudo > 0,
    disponibles: l => l.estado === "disponible",
    ok:          l => l.reportes === 0 && l.mesesAdeudo === 0 && l.estado === "vendido",
  };

  const visibleIds = new Set(lotes.filter(filterFns[filter]).map(l => l.id));

  const counts = {
    criticos:    lotes.filter(l => l.reportes >= 4).length,
    adeudo:      lotes.filter(l => l.mesesAdeudo > 0).length,
    disponibles: lotes.filter(l => l.estado === "disponible").length,
    ok:          lotes.filter(l => l.reportes === 0 && l.mesesAdeudo === 0 && l.estado === "vendido").length,
  };

  const filterButtons = [
    { key: "todos",       label: "Todos",         count: lotes.length,       active: "bg-slate-800 text-white border-slate-800",  inactive: "bg-white text-slate-600 border-slate-200" },
    { key: "criticos",    label: "Críticos",    count: counts.criticos,    active: "bg-red-500 text-white border-red-500",       inactive: "bg-white text-red-500 border-red-200"     },
    { key: "adeudo",      label: "Con adeudo",  count: counts.adeudo,      active: "bg-amber-500 text-white border-amber-500",   inactive: "bg-white text-amber-600 border-amber-200" },
    { key: "disponibles", label: "Disponibles", count: counts.disponibles, active: "bg-green-500 text-white border-green-500",   inactive: "bg-white text-green-600 border-green-200" },
    { key: "ok",          label: "Al corriente", count: counts.ok,          active: "bg-blue-500 text-white border-blue-500",     inactive: "bg-white text-blue-500 border-blue-200"   },
  ];

  return (
    <div className="w-full flex justify-center mt-6 relative">
      <div className="relative w-full max-w-250 flex flex-col gap-4">

        {/* Filter bar */}
        <div className="flex flex-wrap gap-2">
          {filterButtons.map(fb => (
            <button
              key={fb.key}
              onClick={() => setFilter(fb.key)}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-[12px] font-bold border cursor-pointer transition-all ${filter === fb.key ? fb.active : fb.inactive}`}
            >
              {fb.label}
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${filter === fb.key ? "bg-white/25 text-white" : "bg-slate-100 text-slate-500"}`}>
                {fb.count}
              </span>
            </button>
          ))}
        </div>

        {/* Map */}
        <div className="relative w-full">
          <img
            src="https://i.pinimg.com/originals/64/95/fa/6495fa594f87a9d6623f2035a1536b68.jpg"
            alt="Plano del fraccionamiento"
            className="w-full rounded-xl select-none pointer-events-none block"
            draggable={false}
          />

          <svg
            viewBox="0 0 1000 600"
            className="absolute top-0 left-0 w-full h-full"
          >
            <defs>
              <style>{`
                @keyframes lotePulse { 0%,100%{opacity:.55} 50%{opacity:.9} }
                .lote-critico { animation: lotePulse 1.4s ease-in-out infinite; }
              `}</style>
            </defs>

            {lotes.map((lote) => {
              const s       = getLoteStyle(lote);
              const visible = visibleIds.has(lote.id);
              const isHov   = hovered?.id === lote.id;
              const c       = getCentroid(lote.puntos);

              return (
                <g key={lote.id}>
                  <polygon
                    points={lote.puntos}
                    fill={visible ? s.fill : "rgba(200,200,200,0.12)"}
                    stroke={visible ? s.stroke : "#cbd5e1"}
                    strokeWidth={isHov ? 3 : 1.5}
                    className={`transition-all ${visible ? "cursor-pointer" : "cursor-default"} ${visible && s.pulse ? "lote-critico" : ""}`}
                    style={{
                      opacity: visible ? 1 : 0.25,
                      filter: isHov ? `drop-shadow(0 0 6px ${s.stroke})` : "none",
                    }}
                    onMouseEnter={() => visible && setHovered(lote)}
                    onMouseLeave={() => setHovered(null)}
                    onMouseMove={e => setMousePos({ x: e.clientX, y: e.clientY })}
                    onClick={() => visible && setSelected(lote)}
                  />

                  {visible && (
                    <text x={c.x} y={c.y + 1} textAnchor="middle" dominantBaseline="middle"
                      fontSize="13" fontWeight="800" fill="#1e293b" opacity="0.9"
                      style={{ pointerEvents: "none", userSelect: "none" }}>
                      {lote.numero}
                    </text>
                  )}

                  {visible && (lote.reportes > 0 || lote.mesesAdeudo > 0) && (
                    <>
                      <circle cx={c.x + 20} cy={c.y - 22} r="11"
                        fill={s.stroke} opacity="0.95" style={{ pointerEvents: "none" }} />
                      <text x={c.x + 20} y={c.y - 21}
                        textAnchor="middle" dominantBaseline="middle"
                        fontSize="10" fontWeight="900" fill="#fff"
                        style={{ pointerEvents: "none", userSelect: "none" }}>
                        {lote.reportes > 0 ? lote.reportes : lote.mesesAdeudo}
                      </text>
                    </>
                  )}
                </g>
              );
            })}
          </svg>

          <div className="absolute bottom-3 left-3"><Leyenda /></div>
        </div>

      </div>

      <Tooltip lote={hovered} mousePos={mousePos} />
      <LoteModal lote={selected} onClose={() => setSelected(null)} />
    </div>
  );
}