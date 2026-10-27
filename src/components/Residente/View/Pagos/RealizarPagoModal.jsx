import React, { useState, useEffect, useCallback, useRef } from "react";
import { X, CreditCard, AlertCircle, Loader2, CheckCircle2 } from "lucide-react";
import api from "../../../../services/Api";
import { getPagos } from "../../../../services/authServiceTemp";
import StripeCardPayment from "../../../Residente/View/Pagos/StripeCardPayment";

const RealizarPagoModal = ({ isOpen, onClose, onSubmit, initialCargoId = null }) => {
  const requestSequence = useRef(0);
  const invalidateRequests = useCallback(() => { requestSequence.current++; }, []);
  const [listaLotes, setListaLotes] = useState([]);
  const [haySinLote, setHaySinLote] = useState(false);
  const [loteSeleccionado, setLoteSeleccionado] = useState("");
  const [cargosPendientes, setCargosPendientes] = useState([]);
  const [loadingCargos, setLoadingCargos] = useState(false);
  const [loadingSeleccion, setLoadingSeleccion] = useState(false);
  const [cargoActual, setCargoActual] = useState(null);
  const [error, setError] = useState("");
  const [pagos, setPagos] = useState([]);
  const [pagoStripeExitoso, setPagoStripeExitoso] = useState(false);

  const [form, setForm] = useState({
    id_cargo: "",
    monto: "",
    concepto_info: ""
  });

  const actualizarMontoStripe = useCallback((idCargo, importe) => {
    setForm(prev => Number(prev.id_cargo) === idCargo ? { ...prev, monto: String(importe) } : prev);
  }, []);

  const resetForm = useCallback(() => {
    invalidateRequests();
    setForm({ id_cargo: "", monto: "", concepto_info: "" });
    setCargoActual(null);
    setLoteSeleccionado("");
    setCargosPendientes([]);
    setError("");
    setPagoStripeExitoso(false);
    setLoadingCargos(false);
    setLoadingSeleccion(false);
    setListaLotes([]);
    setHaySinLote(false);
  }, [invalidateRequests]);

  const handleLoteChange = (e) => {
    const idLote = e.target.value;
    setLoteSeleccionado(idLote);
    setCargoActual(null);
    setForm({ ...form, id_cargo: "", monto: "", concepto_info: "" });

    if (idLote) {
      fetchCargosDelLote(idLote);
    } else {
      setCargosPendientes([]);
    }
  };

  const fetchCargosDelLote = useCallback(async (idLote, idInicial = null) => {
    const sequence = ++requestSequence.current;
    setLoadingCargos(true);
    setError("");
    try {
      const [cargosRes, pagosRes] = await Promise.all([api.get("/cargos"), getPagos()]);
      if (sequence !== requestSequence.current) return;
      const pagosData = Array.isArray(pagosRes.data) ? pagosRes.data : [];
      setPagos(pagosData);
      const disponibles = cargosRes.data.filter((c) =>
        c.activo !== false && c.activo !== 0 && ['pendiente', 'vencido'].includes(c.estatus?.toLowerCase()) &&
        !pagosData.some((p) => Number(p.id_cargo) === c.id && (p.activo === true || p.activo === 1))
      );
      const lotes = new Map();
      disponibles.forEach(c => {
        if (c.id_lote != null) lotes.set(c.id_lote, { ...c.lote, id_lote: c.id_lote });
      });
      setListaLotes([...lotes.values()]);
      setHaySinLote(disponibles.some(c => c.id_lote == null));
      const pendientes = disponibles.filter(c => idLote === 'todos' || (idLote === 'sin-lote' ? c.id_lote == null : Number(c.id_lote) === Number(idLote)));
      setCargosPendientes(pendientes);
      if (idInicial != null) {
        const inicial = pendientes.find(c => Number(c.id) === Number(idInicial));
        if (!inicial) { setError('Este cargo ya no está disponible para pago. Actualiza tus movimientos.'); return; }
        const { data: vigente } = await api.get(`/cargos/${idInicial}`);
        if (sequence !== requestSequence.current) return;
        if (!vigente.activo || !['pendiente', 'vencido'].includes(vigente.estatus?.toLowerCase())) {
          setError('Este cargo ya no está disponible para pago.'); return;
        }
        setCargoActual(vigente);
        setForm({ id_cargo: String(vigente.id), monto: String(vigente.total_a_pagar), concepto_info: vigente.concepto_pago?.nombre ?? 'Comisión por reporte' });
      }
    } catch (err) {
      if (sequence !== requestSequence.current) return;
      console.error("Error al cargar cargos:", err);
      setError("Error al cargar las deudas del lote seleccionado.");
    } finally {
      if (sequence === requestSequence.current) setLoadingCargos(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchCargosDelLote('todos', initialCargoId);
      setLoteSeleccionado('todos');
    } else {
      resetForm();
    }
    return invalidateRequests;
  }, [isOpen, initialCargoId, fetchCargosDelLote, resetForm, invalidateRequests]);

  const handleCargoChange = async (e) => {
    const id = e.target.value;
    const sequence = ++requestSequence.current;
    setCargoActual(null);
    setForm({ id_cargo: '', monto: '', concepto_info: '' });
    setError('');
    let cargoSelected = cargosPendientes.find((c) => c.id === parseInt(id));

    if (cargoSelected) {
      setLoadingSeleccion(true);
      try {
        const cargoRes = await api.get(`/cargos/${id}`);
        if (sequence !== requestSequence.current) return;
        cargoSelected = cargoRes.data;
      } catch (err) {
        if (sequence !== requestSequence.current) return;
        setError(err?.response?.status === 404 ? "El cargo ya no existe." : "No se pudo consultar el cargo seleccionado.");
        return;
      } finally {
        if (sequence === requestSequence.current) setLoadingSeleccion(false);
      }
    }

    if (cargoSelected) {
      const pagoActivo = pagos.some((p) => Number(p.id_cargo) === cargoSelected.id && (p.activo === true || p.activo === 1));
      if (pagoActivo || cargoSelected.activo === false || cargoSelected.activo === 0 || !['pendiente', 'vencido'].includes(cargoSelected.estatus?.toLowerCase())) {
        setError("Este cargo ya tiene un pago activo o no está disponible para pago.");
        return;
      }
      setError("");
      setCargoActual(cargoSelected);
      setForm({
        ...form,
        id_cargo: id,
        monto: String(cargoSelected.total_a_pagar),
        concepto_info: cargoSelected.concepto_pago?.nombre ?? "Comisión por reporte"
      });
    } else {
      setCargoActual(null);
      setForm({ ...form, id_cargo: "", monto: "", concepto_info: "" });
    }
  };

  const handleStripeSuccess = () => {
    setPagoStripeExitoso(true);
    setTimeout(async () => {
      await onSubmit();
      onClose();
    }, 1800);
  };

  if (!isOpen) return null;

  const tieneRecargoAplicado = cargoActual && Number(form.monto) > Number(cargoActual.monto);

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">

        <div className="bg-[#1e3a6e] p-6 text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-xl">
              <CreditCard size={20} />
            </div>
            <h3 className="font-bold text-lg">Realizar pago</h3>
          </div>
          <button type="button" aria-label="Cerrar pago" onClick={onClose} className="cursor-pointer hover:bg-white/10 p-2 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        {pagoStripeExitoso ? (
          <div className="p-10 flex flex-col items-center gap-3 text-center">
            <CheckCircle2 className="text-green-600" size={48} />
            <p className="font-bold text-gray-700">¡Pago aprobado!</p>
            <p className="text-sm text-gray-400">Actualizando tu estado de cuenta...</p>
          </div>
        ) : (
          <div className="p-8 space-y-5 max-h-[80vh] overflow-y-auto">

            {error && <p className="text-red-500 text-sm text-center font-semibold">{error}</p>}

            {initialCargoId == null && <><div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">
                Seleccionar Propiedad / Lote
              </label>
              <select
                name="lote_selector"
                aria-label="Propiedad o lote"
                disabled={loadingCargos || loadingSeleccion}
                value={loteSeleccionado}
                onChange={handleLoteChange}
                className="w-full px-5 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[#1e3a6e] outline-none text-gray-700 appearance-none cursor-pointer font-medium disabled:opacity-70"
              >
                <option value="todos">Todos mis cargos</option>
                {haySinLote && <option value="sin-lote">Cargos sin lote</option>}
                {listaLotes.map((l) => {
                  const textoManzana = l.manzana || l.id_manzana ? `Mz. ${l.manzana || l.id_manzana}` : "";
                  const textoLote = l.numero ? `Lote ${l.numero}` : `Lote ID: ${l.id_lote}`;
                  const labelCompleto = textoManzana ? `${textoManzana} — ${textoLote}` : textoLote;
                  const fraccionamientoNombre = l.fraccionamiento?.nombre ? ` (${l.fraccionamiento.nombre})` : "";
                  return (
                    <option key={l.id_lote} value={l.id_lote}>
                      {labelCompleto}{fraccionamientoNombre}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">
                Cuenta / Cargo Pendiente
              </label>
              {loadingCargos ? (
                <div className="flex items-center gap-2 py-3 px-5 bg-gray-50 rounded-2xl">
                  <Loader2 className="animate-spin text-[#1e3a6e]" size={16} />
                  <span className="text-sm text-gray-500 font-medium">Buscando deudas...</span>
                </div>
              ) : (
                <select
                  name="id_cargo"
                  aria-label="Cargo pendiente"
                  disabled={!loteSeleccionado || !cargosPendientes.length || loadingSeleccion}
                  value={form.id_cargo}
                  onChange={handleCargoChange}
                  className="w-full px-5 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[#1e3a6e] outline-none text-gray-700 appearance-none cursor-pointer font-medium disabled:opacity-50"
                >
                  <option value="">
                    {!cargosPendientes.length ? 'No hay cargos pendientes' : 'Selecciona un cobro pendiente…'}
                  </option>
                  {cargosPendientes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.concepto_pago?.nombre ?? "Comisión por reporte"} — ${c.total_a_pagar}
                    </option>
                  ))}
                </select>
              )}
            </div></>}

            {initialCargoId != null && (loadingCargos ? <div role="status" className="flex items-center justify-center gap-2 py-5 text-slate-500"><Loader2 className="animate-spin" size={19} />Consultando tu cargo…</div> : cargoActual && <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5"><p className="mb-2 text-xs text-slate-400">Concepto</p><p className="font-semibold text-slate-800">{form.concepto_info}</p>{cargoActual.lote?.numero && <p className="mt-2 text-sm text-slate-500">Lote {cargoActual.lote.numero}</p>}</div>)}

            {loadingSeleccion && <p role="status" className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="animate-spin" size={17} />Consultando el importe…</p>}

            {form.id_cargo && tieneRecargoAplicado && (
              <div className="p-4 rounded-2xl border bg-amber-50 border-amber-100 flex items-center gap-2 text-amber-700 font-bold text-[11px] uppercase tracking-wide animate-in fade-in">
                <AlertCircle size={14} className="text-amber-600 shrink-0" />
                <span>Incluye recargo por vencimiento (${cargoActual.monto_recargo})</span>
              </div>
            )}

            {form.id_cargo && <div className={`rounded-3xl p-5 text-center border transition-all ${
              tieneRecargoAplicado
                ? "bg-amber-50/40 border-amber-200 text-amber-700 focus-within:border-amber-500"
                : "bg-gray-50 border-gray-200 text-[#1e8449] focus-within:border-[#1e8449]"
            }`}>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Monto a pagar</p>
              <div className="flex items-center justify-center">
                <output aria-label="Monto a pagar" className="text-3xl font-bold tracking-tight">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(form.monto))}</output><span className="ml-2 text-xs font-medium text-slate-400">MXN</span>
              </div>
            </div>}

            {form.id_cargo && <div className="flex items-center justify-center gap-2 py-2 text-[#1e3a6e]">
              <CreditCard size={18} />
              <span className="text-sm font-bold">Pago con tarjeta</span>
            </div>}

            {form.id_cargo ? (
              <StripeCardPayment
                key={form.id_cargo}
                idCargo={Number(form.id_cargo)}
                onSuccess={handleStripeSuccess}
                onCancel={onClose}
                onAmountReady={actualizarMontoStripe}
              />
            ) : (
              !loadingCargos && !loadingSeleccion && !error && initialCargoId == null && <p className="text-center text-sm text-gray-400 py-4">{cargosPendientes.length ? 'Selecciona el concepto que quieres pagar.' : 'No tienes cargos pendientes en esta selección.'}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default RealizarPagoModal;
