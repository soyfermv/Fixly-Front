import AsyncButton from "../AsyncButton";
import { useEffect, useState } from 'react';
import { confirmarMejora, cotizarMejora, getSuscripcion, precioPlan } from '../../services/suscripcion';

export default function MejoraPlan({ plan, pendiente, onEstado, onActualizar }) {
  const [cotizacion, setCotizacion] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');
  const [ahora, setAhora] = useState(Date.now);
  useEffect(() => {
    if (!cotizacion) return;
    const timer = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [cotizacion]);

  const cotizar = async () => {
    setOcupado(true);
    setError('');
    setCotizacion(null);
    try { setCotizacion((await cotizarMejora(plan.id)).data); }
    catch (err) { setError(err.response?.data?.message || 'No se pudo calcular la mejora. Intenta nuevamente.'); }
    finally { setOcupado(false); }
  };

  const confirmar = async (clave) => {
    setOcupado(true);
    setError('');
    try {
      onEstado((await confirmarMejora(clave)).data);
      setCotizacion(null);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo confirmar la respuesta. Actualiza el estado antes de continuar.');
      // Recupera el intento guardado para que un reintento use la misma autorización.
      try { onEstado((await getSuscripcion()).data); } catch { /* El mensaje anterior permanece visible. */ }
    } finally { setOcupado(false); }
  };

  const vencida = cotizacion && ahora >= new Date(cotizacion.expira_at).getTime();
  return <section className="rounded-2xl border border-blue-400/40 bg-white/5 p-6 space-y-4" aria-label="Mejorar plan">
    <h2 className="text-xl font-semibold">{pendiente ? 'Mejora pendiente de confirmación' : `Mejorar a ${plan.nombre}`}</h2>
    {error && <p role="alert" className="text-red-200">{error}</p>}
    {pendiente ? <>
      <p>Se conserva tu plan actual hasta confirmar el pago de {precioPlan(pendiente.cobro_centavos / 100)} MXN.</p>
      <div className="flex flex-wrap gap-3">
        {pendiente.url_pago && <a href={pendiente.url_pago} className="rounded-xl bg-blue-600 px-5 py-3">Completar pago en Stripe</a>}
        {pendiente.estado === 'enviando' && <AsyncButton loadingLabel="Procesando..." disabled={ocupado} onClick={() => confirmar(pendiente.clave)} className="rounded-xl bg-blue-600 px-5 py-3 disabled:opacity-50">Reintentar confirmación</AsyncButton>}
        <button disabled={ocupado} onClick={onActualizar} className="rounded-xl border px-5 py-3">Actualizar estado</button>
      </div>
      <p className="text-sm text-gray-300">Si tu banco pide autorización, complétala en Stripe y vuelve a actualizar el estado. No se creará otra suscripción.</p>
    </> : <>
      <p>Se descontará el tiempo no utilizado de tu plan actual. La fecha de renovación se mantiene y el nuevo plan se activa cuando se confirme el pago.</p>
      {cotizacion ? <>
        <dl className="space-y-2">
          <div><dt>Crédito por el plan actual</dt><dd>−{precioPlan(cotizacion.credito_centavos / 100)} MXN</dd></div>
          <div><dt>Nuevo plan por el tiempo restante</dt><dd>{precioPlan(cotizacion.nuevo_periodo_centavos / 100)} MXN</dd></div>
          <div className="text-xl font-semibold"><dt>Total a cobrar ahora</dt><dd>{precioPlan(cotizacion.cobro_centavos / 100)} MXN</dd></div>
          <div><dt>Próxima renovación</dt><dd>{new Date(cotizacion.renovacion).toLocaleString('es-MX')} · {precioPlan(cotizacion.mensualidad_centavos / 100)} MXN al mes</dd></div>
        </dl>
        <p className="text-sm text-gray-300">Al confirmar autorizas este cobro con tu tarjeta guardada y la nueva mensualidad.</p>
        {vencida && <p role="status" className="text-amber-200">La cotización venció. Consulta de nuevo el importe.</p>}
        <AsyncButton loadingLabel="Procesando..." disabled={ocupado || vencida} onClick={() => confirmar(cotizacion.clave)} className="rounded-xl bg-blue-600 px-5 py-3 disabled:opacity-50">{ocupado ? 'Confirmando...' : 'Confirmar y pagar mejora'}</AsyncButton>
      </> : null}
      <AsyncButton loadingLabel="Procesando..." disabled={ocupado} onClick={cotizar} className="rounded-xl border px-5 py-3 disabled:opacity-50">{ocupado ? 'Consultando...' : cotizacion ? 'Volver a calcular' : 'Consultar importe de la mejora'}</AsyncButton>
    </>}
  </section>;
}
