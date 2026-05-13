import { useState, useEffect, useRef, useCallback } from "react";
import Map from 'react-map-gl/mapbox';
import { Source, Layer, NavigationControl } from 'react-map-gl/mapbox';import MapboxDraw from '@mapbox/mapbox-gl-draw';
import 'mapbox-gl/dist/mapbox-gl.css';
import '@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css';
import { getLotes, createLote, getEstatusLote, getClientConfig } from '../../services/AuthServiceTemp';

// ─── HELPERS ────────────────────────────────────────────────
function getLoteStyle(lote) {
  const reportes = lote.reportes_activos || 0;
  const saldoPendiente = lote.saldo_pendiente || 0;
  const mesesAdeudo = lote.meses_adeudo || 0;

  // Crítico: 4+ reportes activos (problemas urgentes de mantenimiento)
  if (reportes >= 4)
    return { 
      color: "#ef4444", 
      fillColor: "rgba(239,68,68,0.55)",
      label: "Crítico", 
      labelBg: "bg-red-100", 
      labelText: "text-red-600" 
    };
    
  // Atención: Tiene adeudo Y reportes (necesita seguimiento)
  if (saldoPendiente > 0 && reportes > 0)
    return { 
      color: "#f97316", 
      fillColor: "rgba(249,115,22,0.55)",
      label: "Atención", 
      labelBg: "bg-orange-100", 
      labelText: "text-orange-600" 
    };
    
  // Moroso: Solo tiene deuda pendiente de cuotas de mantenimiento
  if (saldoPendiente > 0)
    return { 
      color: "#eab308", 
      fillColor: "rgba(234,179,8,0.55)",
      label: "Moroso", 
      labelBg: "bg-yellow-100", 
      labelText: "text-yellow-700" 
    };
    
  // Deshabitado/Vacío: Sin propietario o residentes
  if (!lote.propietario)
    return { 
      color: "#94a3b8", 
      fillColor: "rgba(148,163,184,0.35)",
      label: "Deshabitado", 
      labelBg: "bg-slate-100", 
      labelText: "text-slate-600" 
    };
    
  // Con reportes: Solo tiene reportes activos de mantenimiento
  if (reportes > 0)
    return { 
      color: "#3b82f6", 
      fillColor: "rgba(59,130,246,0.45)",
      label: "Con reporte", 
      labelBg: "bg-blue-100", 
      labelText: "text-blue-700" 
    };
  
  // OK: Todo al corriente (pagos y sin reportes)
  return { 
    color: "#22c55e", 
    fillColor: "rgba(34,197,94,0.35)",
    label: "Al corriente", 
    labelBg: "bg-green-100", 
    labelText: "text-green-700" 
  };
}

// 👇 HELPER PARA FORMATEAR MONTOS
function formatMoney(amount) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN'
  }).format(amount);
}


// ─── TOOLTIP ────────────────────────────────────────────────
function Tooltip({ lote, mousePos }) {
  if (!lote) return null;
  const s = getLoteStyle(lote);
  const reportes = lote.reportes_activos || 0;
  const mesesAdeudo = lote.meses_adeudo || 0;
  const saldoPendiente = lote.saldo_pendiente || 0;
  
  let left = mousePos.x + 18;
  let top = mousePos.y - 10;
  if (typeof window !== "undefined" && left + 260 > window.innerWidth) left = mousePos.x - 270;

  return (
    <div className="fixed z-1001 pointer-events-none min-w-62.5 bg-white rounded-2xl shadow-2xl p-4"
      style={{ top, left, border: `1.5px solid ${s.color}` }}>
      <div className="flex justify-between items-start mb-3">
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Lote #{lote.numero} - Manzana {lote.manzana}
          </p>
          <p className="text-[15px] font-extrabold text-slate-900 mt-0.5">
            {`${lote.propietario?.usuario?.nombre || ''} ${lote.propietario?.usuario?.apellido_paterno || ''}`.trim() || "Sin residente"}
          </p>
        </div>
        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${s.labelBg} ${s.labelText}`}>
          {s.label}
        </span>
      </div>
      
      <div className="flex flex-col gap-1.5 text-[12px]">
        {/* Reportes de mantenimiento */}
        <div className="flex justify-between">
          <span className="text-slate-500">🔧 Reportes activos</span>
          <span className={`font-bold ${reportes >= 4 ? "text-red-500" : reportes > 0 ? "text-blue-500" : "text-green-600"}`}>
            {reportes}
          </span>
        </div>
        
        {/* Cuota de mantenimiento */}
        {saldoPendiente > 0 ? (
          <>
            <div className="flex justify-between">
              <span className="text-slate-500">💳 Adeudo total</span>
              <span className="font-bold text-red-500">{formatMoney(saldoPendiente)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">📅 Meses atrasados</span>
              <span className="font-bold text-amber-500">{mesesAdeudo}</span>
            </div>
          </>
        ) : lote.propietario ? (
          <div className="flex justify-between">
            <span className="text-slate-500">💚 Cuotas</span>
            <span className="font-bold text-green-600">Al día</span>
          </div>
        ) : null}
        
        {/* Tipo de residente */}
        {lote.propietario && (
          <div className="flex justify-between">
            <span className="text-slate-500">👤 Tipo</span>
            <span className="font-bold text-slate-800">
              {lote.propietario?.tipo_residente?.nombre || "Residente"}
            </span>
          </div>
        )}
      </div>
      
      <p className="mt-3 pt-2 border-t border-slate-100 text-[10px] text-slate-400">
        Clic para ver detalles completos
      </p>
    </div>
  );
}

// ─── MODAL ──────────────────────────────────────────────────
function LoteModal({ lote, onClose }) {
  if (!lote) return null;
  const s = getLoteStyle(lote);
  const reportes = lote.reportes_activos || 0;
  const saldoPendiente = lote.saldo_pendiente || 0;
  const totalCargos = lote.total_cargos || 0;
  const totalPagos = lote.total_pagos || 0;
  const mesesAdeudo = lote.meses_adeudo || 0;

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl p-7 w-[420px] max-h-[90vh] overflow-y-auto shadow-2xl" 
           style={{ border: `2px solid ${s.color}` }} 
           onClick={e => e.stopPropagation()}>
        
        {/* Header */}
        <div className="flex justify-between items-start mb-5">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
              Lote #{lote.numero} - Manzana {lote.manzana}
            </p>
            <p className="text-xl font-black text-slate-900 mt-1">
              {lote.propietario?.nombre || "Sin residente asignado"}
            </p>
            {lote.propietario?.email && (
              <p className="text-[11px] text-slate-500 mt-1">
                {lote.propietario.email}
              </p>
            )}
            {lote.propietario?.telefono && (
              <p className="text-[11px] text-slate-500">
                📞 {lote.propietario.telefono}
              </p>
            )}
          </div>
          <button 
            onClick={onClose} 
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 cursor-pointer border-0 transition-colors"
          >
            ✕
          </button>
        </div>
        
        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-2.5 mb-4">
          <div className="bg-slate-50 rounded-xl p-3">
            <p className="text-base mb-1">🔧</p>
            <p className={`text-[17px] font-black ${reportes >= 4 ? "text-red-500" : reportes > 0 ? "text-blue-500" : "text-green-600"}`}>
              {reportes}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">Reportes activos</p>
          </div>
          
          <div className="bg-slate-50 rounded-xl p-3">
            <p className="text-base mb-1">💳</p>
            <p className={`text-[17px] font-black ${saldoPendiente > 0 ? "text-red-500" : "text-green-600"}`}>
              {formatMoney(saldoPendiente)}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">Adeudo</p>
          </div>
          
          <div className="bg-slate-50 rounded-xl p-3">
            <p className="text-base mb-1">📊</p>
            <p className="text-[17px] font-black text-slate-800">
              {formatMoney(totalCargos)}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">Total cargos</p>
          </div>
          
          <div className="bg-slate-50 rounded-xl p-3">
            <p className="text-base mb-1">✅</p>
            <p className="text-[17px] font-black text-green-600">
              {formatMoney(totalPagos)}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">Total pagado</p>
          </div>
        </div>

        {/* Alertas */}
        {saldoPendiente > 0 && (
          <div className="px-4 py-2.5 rounded-xl mb-3 bg-yellow-50 border border-yellow-200 text-yellow-800 text-[12px] font-semibold">
            ⚠️ {mesesAdeudo} {mesesAdeudo === 1 ? 'mes' : 'meses'} de cuota de mantenimiento pendiente
          </div>
        )}

        {reportes >= 4 && (
          <div className="px-4 py-2.5 rounded-xl mb-3 bg-red-50 border border-red-200 text-red-800 text-[12px] font-semibold">
            🚨 Múltiples reportes de mantenimiento activos - Requiere atención
          </div>
        )}

        {!lote.propietario && (
          <div className="px-4 py-2.5 rounded-xl mb-3 bg-slate-50 border border-slate-200 text-slate-600 text-[12px] font-semibold">
            🏠 Lote sin residente asignado
          </div>
        )}

        {/* Información adicional */}
        {lote.propietario && (
          <div className="bg-slate-50 rounded-xl p-3 mb-4">
            <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Información del residente</p>
            <div className="space-y-1 text-[12px]">
              <div className="flex justify-between">
                <span className="text-slate-500">Tipo de residente:</span>
                <span className="font-semibold text-slate-700">
                  {lote.propietario.tipo || "Propietario"}
                </span>
              </div>
              {lote.propietario.fecha_ingreso && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Fecha de ingreso:</span>
                  <span className="font-semibold text-slate-700">
                    {new Date(lote.propietario.fecha_ingreso).toLocaleDateString('es-MX')}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Botones de acción */}
        <div className="grid grid-cols-2 gap-2">
          <button className="py-2.5 rounded-xl text-[13px] font-bold bg-slate-900 text-white border-0 cursor-pointer hover:bg-slate-700 transition-colors">
            Ver detalles
          </button>
          <button className="py-2.5 rounded-xl text-[13px] font-bold bg-blue-500 text-white border-0 cursor-pointer hover:bg-blue-600 transition-colors">
            + Reporte
          </button>
          {lote.propietario && (
            <>
              <button className="py-2.5 rounded-xl text-[13px] font-bold bg-green-500 text-white border-0 cursor-pointer hover:bg-green-600 transition-colors">
                Registrar pago
              </button>
              <button className="py-2.5 rounded-xl text-[13px] font-bold bg-amber-500 text-white border-0 cursor-pointer hover:bg-amber-600 transition-colors">
                Ver historial
              </button>
            </>
          )}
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
        { cls: "bg-green-500", label: "Al corriente" },
        { cls: "bg-blue-500", label: "Con reportes" },
        { cls: "bg-yellow-400", label: "Moroso" },
        { cls: "bg-orange-500", label: "Moroso + reportes" },
        { cls: "bg-red-500", label: "Crítico" },
        { cls: "bg-slate-400", label: "Deshabitado" },
      ].map(item => (
        <div key={item.label} className="flex items-center gap-1.5">
          <div className={`w-2.5 h-2.5 rounded-sm ${item.cls}`} />
          <span className="text-[11px] text-slate-500">{item.label}</span>
        </div>
      ))}
    </div>
  );
}

// ─── FORM MODAL ──────────────────────────────────────────────
function LoteFormModal({ onClose, onSave, estatusLotes }) {
  const [formData, setFormData] = useState({
    numero: '',
    manzana: '',
    id_statuslote: '',
    tiene_adeudo: false,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[2000]">
      <div className="bg-white rounded-2xl p-6 w-96 shadow-2xl">
        <h2 className="text-xl font-bold mb-4">Nuevo Lote</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Número</label>
            <input
              type="text"
              required
              className="w-full border rounded-lg px-3 py-2"
              value={formData.numero}
              onChange={(e) => setFormData({ ...formData, numero: e.target.value })}
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Manzana</label>
            <input
              type="text"
              required
              className="w-full border rounded-lg px-3 py-2"
              value={formData.manzana}
              onChange={(e) => setFormData({ ...formData, manzana: e.target.value })}
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Estado</label>
            <select
              required
              className="w-full border rounded-lg px-3 py-2"
              value={formData.id_statuslote}
              onChange={(e) => setFormData({ ...formData, id_statuslote: parseInt(e.target.value) })}
            >
              <option value="">Selecciona un estado</option>
              {estatusLotes.map((status) => (
                <option key={status.id} value={status.id}>
                  {status.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 font-bold"
            >
              Guardar
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-300 py-2 rounded-lg hover:bg-gray-400 font-bold"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── MAIN ────────────────────────────────────────────────────
export default function MapaLotes() {
  const [lotes, setLotes] = useState([]);
  const [estatusLotes, setEstatusLotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hovered, setHovered] = useState(null);
  const [selected, setSelected] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [filter, setFilter] = useState("todos");
  const [showFormModal, setShowFormModal] = useState(false);
  const [newLoteGeometry, setNewLoteGeometry] = useState(null);
  const [mapboxToken, setMapboxToken] = useState(null);
  
  const mapRef = useRef(null);
  const drawRef = useRef(null);

  const [viewState, setViewState] = useState({
    longitude: -89.5926,
    latitude: 20.9674,
    zoom: 17
  });

  useEffect(() => {
    loadInitialData(); // 👈 Cambio: solo se ejecuta una vez
  }, []);

  // Inicializar MapboxDraw cuando el mapa esté listo
  const onMapLoad = useCallback(() => {
    const map = mapRef.current?.getMap();
    if (!map || drawRef.current) return;

    const draw = new MapboxDraw({
      displayControlsDefault: false,
      controls: {
        polygon: true,
        trash: true
      },
      defaultMode: 'simple_select',
      styles: [
        {
          'id': 'gl-draw-polygon-fill-inactive',
          'type': 'fill',
          'filter': ['all', ['==', 'active', 'false'], ['==', '$type', 'Polygon']],
          'paint': {
            'fill-color': '#3b82f6',
            'fill-opacity': 0.3
          }
        },
        {
          'id': 'gl-draw-polygon-stroke-inactive',
          'type': 'line',
          'filter': ['all', ['==', 'active', 'false'], ['==', '$type', 'Polygon']],
          'paint': {
            'line-color': '#3b82f6',
            'line-width': 2
          }
        },
        {
          'id': 'gl-draw-polygon-fill-active',
          'type': 'fill',
          'filter': ['all', ['==', 'active', 'true'], ['==', '$type', 'Polygon']],
          'paint': {
            'fill-color': '#3b82f6',
            'fill-opacity': 0.5
          }
        },
        {
          'id': 'gl-draw-polygon-stroke-active',
          'type': 'line',
          'filter': ['all', ['==', 'active', 'true'], ['==', '$type', 'Polygon']],
          'paint': {
            'line-color': '#3b82f6',
            'line-width': 3
          }
        },
        {
          'id': 'gl-draw-line-inactive',
          'type': 'line',
          'filter': ['all', ['==', 'active', 'false'], ['==', '$type', 'LineString']],
          'paint': {
            'line-color': '#3b82f6',
            'line-width': 2
          }
        },
        {
          'id': 'gl-draw-line-active',
          'type': 'line',
          'filter': ['all', ['==', 'active', 'true'], ['==', '$type', 'LineString']],
          'paint': {
            'line-color': '#3b82f6',
            'line-width': 3
          }
        },
        {
          'id': 'gl-draw-polygon-and-line-vertex-inactive',
          'type': 'circle',
          'filter': ['all', ['==', 'meta', 'vertex'], ['==', '$type', 'Point']],
          'paint': {
            'circle-radius': 4,
            'circle-color': '#fff',
            'circle-stroke-color': '#3b82f6',
            'circle-stroke-width': 2
          }
        }
      ]
    });

    map.addControl(draw, 'top-right');
    drawRef.current = draw;

    map.on('draw.create', (e) => {
      const feature = e.features[0];
      setNewLoteGeometry(feature.geometry);
      setShowFormModal(true);
      draw.deleteAll();
    });

  }, []);

  // 👇 NUEVA FUNCIÓN: Carga inicial (solo una vez)
  const loadInitialData = async () => {
    try {
      setLoading(true);
      
      const [configRes, lotesRes, estatusRes] = await Promise.all([
        getClientConfig(),
        getLotes(),
        getEstatusLote()
      ]);
      
      setMapboxToken(configRes.data.mapbox_token);
      
      const lotesConCoordenadas = lotesRes.data.map(lote => {
        if (lote.coordenadas && typeof lote.coordenadas === 'string') {
          try {
            lote.coordenadas = JSON.parse(lote.coordenadas);
          } catch (e) {
            console.error(`Error parseando coordenadas del lote ${lote.id}:`, e);
            lote.coordenadas = null;
          }
        }
        return lote;
      });
      
      setLotes(lotesConCoordenadas);
      setEstatusLotes(estatusRes.data);
    } catch (error) {
      console.error('Error cargando datos:', error);
    } finally {
      setLoading(false);
    }
  };

  // 👇 NUEVA FUNCIÓN: Solo recarga lotes (no el token ni estatus)
  const reloadLotes = async () => {
    try {
      const lotesRes = await getLotes();
      
      const lotesConCoordenadas = lotesRes.data.map(lote => {
        if (lote.coordenadas && typeof lote.coordenadas === 'string') {
          try {
            lote.coordenadas = JSON.parse(lote.coordenadas);
          } catch (e) {
            console.error(`Error parseando coordenadas del lote ${lote.id}:`, e);
            lote.coordenadas = null;
          }
        }
        return lote;
      });
      
      setLotes(lotesConCoordenadas);
    } catch (error) {
      console.error('Error recargando lotes:', error);
    }
  };

  const handleSaveLote = async (formData) => {
    try {
      await createLote({
        ...formData,
        coordenadas: newLoteGeometry,
      });
      setShowFormModal(false);
      setNewLoteGeometry(null);
      
      // 👇 CAMBIO: Solo recargar lotes, no todo
      await reloadLotes();
      
      // 👇 OPCIONAL: Mensaje de éxito
      // Puedes usar una librería de notificaciones o un simple alert
      console.log('Lote creado exitosamente');
      
    } catch (error) {
      console.error('Error guardando lote:', error);
      alert('Error al guardar el lote');
    }
  };

  const filterFns = {
    todos: () => true,
    criticos: l => (l.reportes_activos || 0) >= 4,
    morosos: l => (l.saldo_pendiente || 0) > 0, // 👈 Cambio: "adeudo" -> "morosos"
    deshabitados: l => !l.propietario, // 👈 Cambio: "disponibles" -> "deshabitados"
    ok: l => (l.reportes_activos || 0) === 0 && (l.saldo_pendiente || 0) === 0 && l.propietario,
  };

  const filteredLotes = lotes.filter(filterFns[filter]);

  const counts = {
    criticos: lotes.filter(l => (l.reportes_activos || 0) >= 4).length,
    morosos: lotes.filter(l => (l.saldo_pendiente || 0) > 0).length,
    deshabitados: lotes.filter(l => !l.propietario).length,
    ok: lotes.filter(l => (l.reportes_activos || 0) === 0 && (l.saldo_pendiente || 0) === 0 && l.propietario).length,
  };

  const filterButtons = [
    { key: "todos", label: "Todos", count: lotes.length, active: "bg-slate-800 text-white border-slate-800", inactive: "bg-white text-slate-600 border-slate-200" },
    { key: "criticos", label: "Críticos", count: counts.criticos, active: "bg-red-500 text-white border-red-500", inactive: "bg-white text-red-500 border-red-200" },
    { key: "morosos", label: "Morosos", count: counts.morosos, active: "bg-amber-500 text-white border-amber-500", inactive: "bg-white text-amber-600 border-amber-200" },
    { key: "deshabitados", label: "Deshabitados", count: counts.deshabitados, active: "bg-slate-500 text-white border-slate-500", inactive: "bg-white text-slate-600 border-slate-200" },
    { key: "ok", label: "Al corriente", count: counts.ok, active: "bg-green-500 text-white border-green-500", inactive: "bg-white text-green-600 border-green-200" },
  ];

  const geojsonData = {
    type: 'FeatureCollection',
    features: filteredLotes
      .filter(lote => lote.coordenadas)
      .map(lote => ({
        type: 'Feature',
        geometry: lote.coordenadas,
        properties: {
          id: lote.id,
          numero: lote.numero,
          manzana: lote.manzana,
          ...getLoteStyle(lote)
        }
      }))
  };

  const handleMapClick = (e) => {
    const features = e.features;
    if (features && features.length > 0) {
      const feature = features[0];
      const lote = lotes.find(l => l.id === feature.properties.id);
      if (lote) {
        setSelected(lote);
      }
    }
  };

  const handleMapMouseMove = (e) => {
    setMousePos({ x: e.point.x, y: e.point.y });
    
    const features = e.features;
    if (features && features.length > 0) {
      const feature = features[0];
      const lote = lotes.find(l => l.id === feature.properties.id);
      setHovered(lote);
      e.target.getCanvas().style.cursor = 'pointer';
    } else {
      setHovered(null);
      e.target.getCanvas().style.cursor = '';
    }
  };

  // ESPERAR A QUE LLEGUE EL TOKEN
  if (loading || !mapboxToken) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-gray-600">Cargando mapa...</div>
      </div>
    );
  }

  return (
    <div className="w-full flex justify-center mt-6 relative">
      <div className="relative w-full max-w-7xl flex flex-col gap-4">
        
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
        <div className="relative w-full h-[600px] rounded-xl overflow-hidden shadow-lg">
          <Map
            ref={mapRef}
            {...viewState}
            onMove={evt => setViewState(evt.viewState)}
            onLoad={onMapLoad}
            mapStyle="mapbox://styles/mapbox/streets-v12"
            mapboxAccessToken={mapboxToken} // USAR TOKEN DEL BACKEND
            interactiveLayerIds={['lotes-fill']}
            onClick={handleMapClick}
            onMouseMove={handleMapMouseMove}
          >
            <NavigationControl position="top-left" />

            <Source id="lotes" type="geojson" data={geojsonData}>
              <Layer
                id="lotes-fill"
                type="fill"
                paint={{
                  'fill-color': ['get', 'fillColor'],
                  'fill-opacity': 0.6
                }}
              />
              
              <Layer
                id="lotes-outline"
                type="line"
                paint={{
                  'line-color': ['get', 'color'],
                  'line-width': 2
                }}
              />
              
              <Layer
                id="lotes-labels"
                type="symbol"
                layout={{
                  'text-field': ['get', 'numero'],
                  'text-size': 14,
                  'text-font': ['DIN Offc Pro Bold', 'Arial Unicode MS Bold']
                }}
                paint={{
                  'text-color': '#1e293b',
                  'text-halo-color': '#ffffff',
                  'text-halo-width': 2
                }}
              />
            </Source>
          </Map>

          <div className="absolute bottom-3 left-3 z-10">
            <Leyenda />
          </div>
        </div>
      </div>

      <Tooltip lote={hovered} mousePos={mousePos} />
      <LoteModal lote={selected} onClose={() => setSelected(null)} />
      
      {showFormModal && (
        <LoteFormModal
          onClose={() => {
            setShowFormModal(false);
            setNewLoteGeometry(null);
          }}
          onSave={handleSaveLote}
          estatusLotes={estatusLotes}
        />
      )}
    </div>
  );
}
