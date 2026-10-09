import React, { useState, useEffect, useCallback } from "react";
import { X, CreditCard, AlertCircle, Loader2, CheckCircle2 } from "lucide-react";
import api from "../../../../services/Api";
import { getPagos } from "../../../../services/authServiceTemp";
import StripeCardPayment from "../../../Residente/View/Pagos/StripeCardPayment";

const RealizarPagoModal = ({ isOpen, onClose, onSubmit }) => {
  const [listaLotes, setListaLotes] = useState([]);
  const [loteSeleccionado, setLoteSeleccionado] = useState("");
  const [cargosPendientes, setCargosPendientes] = useState([]);
  const [loadingCargos, setLoadingCargos] = useState(false);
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

  useEffect(() => {
    if (isOpen) {
      obtenerLotesDesdeStorage();
    } else {
      resetForm();
    }
  }, [isOpen]);

  const resetForm = () => {
    setForm({ id_cargo: "", monto: "", concepto_info: "" });
    setCargoActual(null);
    setLoteSeleccionado("");
    setCargosPendientes([]);
    setError("");
    setPagoStripeExitoso(false);
  };

  const obtenerLotesDesdeStorage = () => {
    try {
      const dataLote = JSON.parse(localStorage.getItem("lote"));
      if (!dataLote) {
        setError("No se encontró información de tus propiedades.");
        return;
      }
      const arrayLotes = Array.isArray(dataLote) ? dataLote : [dataLote];
      setListaLotes(arrayLotes);

      if (arrayLotes.length === 1) {
        const idUnico = arrayLotes[0].id_lote;
        setLoteSeleccionado(idUnico);
        fetchCargosDelLote(idUnico);
      }
    } catch (err) {
      console.error("Error al leer el localStorage:", err);
      setError("Error de sincronización de datos de usuario.");
    }
  };

  const handleLoteChange = (e) => {
    const idLote = e.target.value;
    setLoteSeleccionado(idLote);
    setCargoActual(null);
    setForm({ ...form, id_cargo: "", monto: "", concepto_info: "" });

    if (idLote) {
      fetchCargosDelLote(Number(idLote));
    } else {
      setCargosPendientes([]);
    }
  };

  const fetchCargosDelLote = async (idLote) => {
    setLoadingCargos(true);
    setError("");
    try {
      const [cargosRes, pagosRes] = await Promise.all([api.get("/cargos"), getPagos()]);
      const pagosData = Array.isArray(pagosRes.data) ? pagosRes.data : [];
      setPagos(pagosData);
      const pendientes = cargosRes.data.filter((c) =>
        c.id_lote === idLote && c.activo !== false && c.activo !== 0 && c.estatus?.toLowerCase() !== "pagado" &&
        !pagosData.some((p) => Number(p.id_cargo) === c.id && (p.activo === true || p.activo === 1))
      );
      setCargosPendientes(pendientes);
    } catch (err) {
      console.error("Error al cargar cargos:", err);
      setError("Error al cargar las deudas del lote seleccionado.");
    } finally {
      setLoadingCargos(false);
    }
  };

  const handleCargoChange = async (e) => {
    const id = e.target.value;
    let cargoSelected = cargosPendientes.find((c) => c.id === parseInt(id));

    if (cargoSelected) {
      try {
        const cargoRes = await api.get(`/cargos/${id}`);
        cargoSelected = cargoRes.data;
      } catch (err) {
        setError(err?.response?.status === 404 ? "El cargo ya no existe." : "No se pudo consultar el cargo seleccionado.");
        return;
      }
    }

    if (cargoSelected) {
      const pagoActivo = pagos.some((p) => Number(p.id_cargo) === cargoSelected.id && (p.activo === true || p.activo === 1));
      if (pagoActivo || cargoSelected.activo === false || cargoSelected.activo === 0 || cargoSelected.estatus?.toLowerCase() === "pagado") {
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
          <button type="button" onClick={onClose} className="hover:bg-white/10 p-2 rounded-full transition-colors">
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

            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">
                Seleccionar Propiedad / Lote
              </label>
              <select
                name="lote_selector"
                value={loteSeleccionado}
                onChange={handleLoteChange}
                disabled={listaLotes.length <= 1}
                className="w-full px-5 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[#1e3a6e] outline-none text-gray-700 appearance-none cursor-pointer font-medium disabled:opacity-70"
              >
                {listaLotes.length > 1 && <option value="">Selecciona a qué lote corresponde...</option>}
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
                  disabled={!loteSeleccionado}
                  value={form.id_cargo}
                  onChange={handleCargoChange}
                  className="w-full px-5 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[#1e3a6e] outline-none text-gray-700 appearance-none cursor-pointer font-medium disabled:opacity-50"
                >
                  <option value="">
                    {!loteSeleccionado ? "Primero selecciona un lote..." : "Selecciona un cobro pendiente..."}
                  </option>
                  {cargosPendientes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.concepto_pago?.nombre ?? "Comisión por reporte"} — ${c.total_a_pagar}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {form.id_cargo && tieneRecargoAplicado && (
              <div className="p-4 rounded-2xl border bg-amber-50 border-amber-100 flex items-center gap-2 text-amber-700 font-bold text-[11px] uppercase tracking-wide animate-in fade-in">
                <AlertCircle size={14} className="text-amber-600 shrink-0" />
                <span>Incluye recargo por vencimiento (${cargoActual.monto_recargo})</span>
              </div>
            )}

            <div className={`rounded-3xl p-5 text-center border-2 border-dashed transition-all ${
              tieneRecargoAplicado
                ? "bg-amber-50/40 border-amber-200 text-amber-700 focus-within:border-amber-500"
                : "bg-gray-50 border-gray-200 text-[#1e8449] focus-within:border-[#1e8449]"
            }`}>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Monto a pagar</p>
              <div className="flex items-center justify-center">
                <span className="text-2xl font-bold mr-1">$</span>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  readOnly
                  value={form.monto}
                  className="bg-transparent text-4xl font-black w-full text-center outline-none border-none focus:ring-0 placeholder:text-gray-300 disabled:text-gray-700"
                />
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 p-4 rounded-2xl border-2 border-[#1e3a6e] bg-blue-50 text-[#1e3a6e]">
              <CreditCard size={18} />
              <span className="text-sm font-bold">Pago con tarjeta</span>
            </div>

            {form.id_cargo ? (
              <StripeCardPayment
                key={form.id_cargo}
                idCargo={Number(form.id_cargo)}
                onSuccess={handleStripeSuccess}
                onCancel={onClose}
                onAmountReady={actualizarMontoStripe}
              />
            ) : (
              <p className="text-center text-sm text-gray-400 py-4">
                Selecciona un cobro pendiente para continuar.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default RealizarPagoModal;
