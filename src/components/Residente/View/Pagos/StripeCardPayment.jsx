import React, { useEffect, useState } from "react";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import api from "../../../../services/Api";
import { getStripe } from "../../../../services/stripe";
import { playPaymentSound } from "../../../../Utils/sounds";

const CheckoutForm = ({ onSuccess, onCancel, beforeConfirm }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setSubmitting(true);
    setError("");

    try {
      if (!await beforeConfirm()) return;
      const { error: submitError, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: { return_url: new URL('/residente/pagos', window.location.origin).href },
        redirect: "if_required",
      });

      if (submitError) {
        if (['api_connection_error', 'api_error'].includes(submitError.type)) {
          setError('No se pudo consultar el resultado. Cierra y vuelve a abrir este cobro para revisar su estado; no pagues otra vez.');
          setLoadError(true);
          return;
        }
        setError(submitError.message || "No se pudo procesar la tarjeta.");
        return;
      }

      if (paymentIntent?.status === "succeeded") {
        try {
          await onSuccess();
          playPaymentSound();
        } catch {
          setError('Stripe recibió el pago, pero falta actualizar el cargo. Cierra y vuelve a abrir este cobro para consultar su estado; no pagues otra vez.');
          setLoadError(true);
        }
      } else if (paymentIntent?.status === "processing") {
        setError("Tu pago está siendo procesado. Te avisaremos cuando se confirme.");
        setLoadError(true);
      } else {
        setError("El pago no pudo completarse. Intenta con otra tarjeta.");
      }

    } catch {
      setError('No se pudo consultar el resultado. Cierra y vuelve a abrir este cobro para revisar su estado; no pagues otra vez.');
      setLoadError(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement onLoadError={({ error: fallo }) => {
        setLoadError(true);
        setError(fallo?.message || 'No se pudo cargar el formulario. Vuelve a abrir el cobro para consultar su estado.');
      }} />

      {error && (
        <p className="flex items-center gap-2 text-red-500 text-sm font-semibold">
          <AlertCircle size={16} className="shrink-0" />
          {error}
        </p>
      )}

      <div className="flex flex-col gap-2 pt-2">
        <button
          type="submit"
          disabled={!stripe || submitting || loadError}
          className="w-full bg-[#1e8449] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#166534] active:scale-95 transition-all shadow-lg disabled:opacity-50"
        >
          {submitting ? <Loader2 className="animate-spin" size={20} /> : <CheckCircle2 size={20} />}
          {submitting ? "Procesando..." : "Pagar con tarjeta"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="w-full text-gray-400 py-2 text-sm font-semibold hover:text-gray-600 transition-colors"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
};

const StripeCardPayment = ({ idCargo, onSuccess, onCancel, onAmountReady }) => {
  const [estado, setEstado] = useState(null);
  const [clientSecret, setClientSecret] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [avisoImporte, setAvisoImporte] = useState('');

  useEffect(() => {
    let activo = true;

    const crearIntent = async () => {
      setLoading(true);
      setError("");
      setClientSecret(null);
      setEstado(null);
      setAvisoImporte('');
      try {
        const res = await api.post("/pagos/stripe/intent", { id_cargo: idCargo });
        if (activo) {
          setEstado(res.data);
          setClientSecret(res.data.client_secret || null);
          if (res.data.amount_updated) setAvisoImporte('El importe se actualizó por vencimiento. Revisa el nuevo total antes de pagar.');
          if (res.data.client_secret && Number.isFinite(Number(res.data.amount))) {
            onAmountReady?.(idCargo, Number(res.data.amount));
          }
        }
      } catch (err) {
        if (activo) {
          const msg = err?.response?.data?.message || "No se pudo iniciar el pago con tarjeta.";
          setError(msg);
        }
      } finally {
        if (activo) setLoading(false);
      }
    };

    if (idCargo) crearIntent();

    return () => {
      activo = false;
    };
  }, [idCargo, onAmountReady]);

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-6 justify-center">
        <Loader2 className="animate-spin text-[#1e3a6e]" size={20} />
        <span className="text-sm text-gray-500 font-medium">Preparando el cobro...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 rounded-2xl border bg-red-50 border-red-100 flex items-center gap-2 text-red-600 font-semibold text-sm">
        <AlertCircle size={16} className="shrink-0" />
        {error}
      </div>
    );
  }

  if (!clientSecret) {
    return (
      <div className="space-y-4 text-center" role="status">
        <p>{estado?.status === 'succeeded' ? 'Este cargo ya está pagado. El pago se registró en Fixly.' : (estado?.message || 'No se pudo preparar el formulario de pago.')}</p>
        <button type="button" onClick={estado?.status === 'succeeded' ? onSuccess : onCancel} className="rounded-xl bg-blue-600 px-4 py-3 text-white">
          {estado?.status === 'succeeded' ? 'Actualizar mis pagos' : 'Cerrar'}
        </button>
      </div>
    );
  }

  const confirmarEnServidor = async () => {
    const { data } = await api.post('/pagos/stripe/intent', { id_cargo: idCargo });
    if (data.status !== 'succeeded') throw new Error('Confirmación pendiente');
    await onSuccess();
  };

  const verificarAntesDePagar = async () => {
    const { data } = await api.post('/pagos/stripe/intent', { id_cargo: idCargo });
    if (data.status === 'succeeded') {
      await onSuccess();
      playPaymentSound();
      return false;
    }
    if (!data.client_secret) {
      setEstado(data);
      setClientSecret(null);
      return false;
    }
    if (data.payment_intent_id !== estado.payment_intent_id || Number(data.amount) !== Number(estado.amount)) {
      setEstado(data);
      setClientSecret(data.client_secret);
      onAmountReady?.(idCargo, Number(data.amount));
      setAvisoImporte('El importe cambió por vencimiento. Revisa el nuevo total y vuelve a confirmar el pago.');
      return false;
    }
    return true;
  };

  return (
    <div className="space-y-4">
      {avisoImporte && <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{avisoImporte}</p>}
      <p className="text-sm font-semibold text-gray-700">
        Importe de este pago: {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(estado.amount)} MXN
      </p>
      <Elements
        key={`${estado.stripe_account_id || 'fixly'}:${estado.payment_intent_id}`}
        stripe={getStripe(estado.stripe_account_id, estado.publishable_key)}
        options={{ clientSecret }}
      >
        <CheckoutForm onSuccess={confirmarEnServidor} onCancel={onCancel} beforeConfirm={verificarAntesDePagar} />
      </Elements>
    </div>
  );
};

export default StripeCardPayment;
