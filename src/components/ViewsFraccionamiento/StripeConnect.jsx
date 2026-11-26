import { useEffect, useState } from 'react';
import {
  AlertCircle, ArrowUpRight, CheckCircle2, Clock3, CreditCard,
  FlaskConical, Landmark, Loader2, RefreshCw, ShieldCheck,
} from 'lucide-react';
import api from '../../services/Api';

function EstadoCapacidad({ titulo, detalle, habilitada, conectada, icono }) {
  const Icono = icono;
  const etiqueta = !conectada ? 'Sin conectar' : habilitada ? 'Habilitados' : 'Pendientes';
  const estilo = !conectada
    ? 'bg-gray-100 text-gray-600'
    : habilitada ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800';
  const IconoEstado = habilitada && conectada ? CheckCircle2 : Clock3;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="rounded-lg bg-gray-50 p-2.5 text-[#1632A6]">
          <Icono size={19} aria-hidden="true" />
        </div>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${estilo}`}>
          <IconoEstado size={13} aria-hidden="true" />
          {etiqueta}
        </span>
      </div>
      <h3 className="mt-4 text-sm font-semibold text-gray-900">{titulo}</h3>
      <p className="mt-1 text-sm leading-relaxed text-gray-500">{detalle}</p>
    </div>
  );
}

export default function StripeConnect() {
  const [estado, setEstado] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [accion, setAccion] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;
    api.post('/stripe-connect/reconciliar')
      .then(({ data }) => { if (activo) setEstado(data); })
      .catch(err => { if (activo) setError(err.response?.data?.message || 'No se pudo consultar tu cuenta de Stripe.'); })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, []);

  const ejecutar = async (onboarding = false) => {
    setAccion(onboarding ? 'conectar' : 'actualizar');
    setError('');
    try {
      const { data } = await api.post(onboarding ? '/stripe-connect/onboarding' : '/stripe-connect/reconciliar');
      if (onboarding) {
        const url = new URL(data.url);
        if (url.protocol !== 'https:' || !url.hostname.endsWith('.stripe.com')) throw new Error('Enlace de Stripe inválido.');
        window.location.assign(url.href);
      } else setEstado(data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'No se pudo completar la operación.');
    } finally {
      setAccion(null);
    }
  };

  const ocupado = cargando || accion !== null;
  const conectada = Boolean(estado?.conectada);
  const faltanRequisitos = conectada && estado.pendientes?.length > 0;
  const enRevision = conectada && estado.en_revision;
  const necesitaCompletar = conectada && (!estado.details_submitted || !estado.charges_enabled || !estado.payouts_enabled || faltanRequisitos);
  const soloEnRevision = enRevision && !faltanRequisitos;
  const foco = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1632A6] focus-visible:ring-offset-2';

  return (
    <section aria-labelledby="stripe-connect-titulo" aria-busy={ocupado} className="mb-6 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3 sm:gap-4">
            <div className="shrink-0 rounded-xl bg-[#1632A6]/10 p-3 text-[#1632A6]">
              <CreditCard size={23} aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Pagos del fraccionamiento</p>
              <h2 id="stripe-connect-titulo" className="mt-1 text-lg font-bold text-gray-900 sm:text-xl">Cuenta para recibir cuotas</h2>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-gray-500">Gestiona la conexión con Stripe y consulta el estado de los cobros y depósitos.</p>
            </div>
          </div>
          {estado && (
            <span className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${estado.livemode ? 'border-emerald-100 bg-emerald-50 text-emerald-700' : 'border-indigo-100 bg-indigo-50 text-indigo-700'}`}>
              {estado.livemode ? <ShieldCheck size={14} aria-hidden="true" /> : <FlaskConical size={14} aria-hidden="true" />}
              {estado.livemode ? 'Producción' : 'Modo de pruebas'}
            </span>
          )}
        </div>

        {error && (
          <div role="alert" className="mt-5 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-red-800">
            <AlertCircle size={19} className="mt-0.5 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm font-semibold">No se pudo completar la operación</p>
              <p className="mt-1 break-words text-sm leading-relaxed">{error}</p>
            </div>
          </div>
        )}

        {cargando ? (
          <div className="mt-6" role="status">
            <span className="sr-only">Consultando tu cuenta de Stripe...</span>
            <div aria-hidden="true" className="motion-safe:animate-pulse">
              <div className="mb-4 h-4 w-40 rounded bg-gray-100" />
              <div className="grid gap-4 sm:grid-cols-2">
                {[0, 1].map(item => (
                  <div key={item} className="rounded-xl border border-gray-100 p-5">
                    <div className="flex justify-between"><div className="h-10 w-10 rounded-lg bg-gray-100" /><div className="h-6 w-24 rounded-full bg-gray-100" /></div>
                    <div className="mt-4 h-4 w-32 rounded bg-gray-100" />
                    <div className="mt-3 h-3 w-full rounded bg-gray-50" />
                    <div className="mt-2 h-3 w-3/4 rounded bg-gray-50" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : estado ? (
          <div className="mt-6">
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-gray-700" role="status">
              {conectada ? <CheckCircle2 size={17} className="text-emerald-600" aria-hidden="true" /> : <CreditCard size={17} className="text-gray-400" aria-hidden="true" />}
              {conectada ? 'Cuenta conectada con Stripe' : 'Conecta una cuenta para comenzar'}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <EstadoCapacidad
                titulo="Cobros de cuotas"
                icono={CreditCard}
                conectada={conectada}
                habilitada={estado.charges_enabled}
                detalle={!conectada ? 'Conecta tu cuenta para habilitar los cobros.' : estado.charges_enabled ? (estado.livemode ? 'Stripe ha habilitado los cobros de esta cuenta.' : 'La cuenta está habilitada para cobros de prueba.') : 'Completa los requisitos de Stripe para habilitar los cobros.'}
              />
              <EstadoCapacidad
                titulo="Depósitos al banco"
                icono={Landmark}
                conectada={conectada}
                habilitada={estado.payouts_enabled}
                detalle={!conectada ? 'Configura en Stripe la cuenta que recibirá los depósitos.' : estado.payouts_enabled ? (estado.livemode ? 'Stripe ha habilitado los depósitos de esta cuenta.' : 'Los depósitos están habilitados en el entorno de pruebas.') : 'Stripe aún no habilita los depósitos. Revisa la configuración de tu cuenta.'}
              />
            </div>
            {(necesitaCompletar || enRevision) && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-100 bg-amber-50/70 p-3.5 text-amber-900">
                <Clock3 size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
                <div className="text-sm leading-relaxed">
                  <p className="font-semibold">{soloEnRevision ? 'Stripe está revisando tu información' : 'Termina la configuración de tu cuenta'}</p>
                  <p className="mt-1">{soloEnRevision
                    ? 'Ya enviaste información para verificar. Espera la respuesta de Stripe y utiliza Actualizar estado para consultar el avance.'
                    : faltanRequisitos
                      ? 'Stripe solicita información o documentos para verificar tu cuenta. Pulsa Terminar configuración para completar los requisitos directamente en Stripe.'
                      : 'Continúa en Stripe para revisar los pasos necesarios para habilitar tu cuenta.'}</p>
                  {!soloEnRevision && <p className="mt-1">Los documentos se envían directamente a Stripe. Al regresar, actualizaremos el estado de tu cuenta.</p>}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-5 rounded-xl border border-dashed border-gray-200 bg-gray-50 p-4 text-sm text-gray-500">Reintenta la consulta para conocer el estado de tu cuenta.</div>
        )}

        <div className="mt-5 flex items-start gap-2.5 text-xs leading-relaxed text-gray-500">
          <ShieldCheck size={16} className="mt-0.5 shrink-0 text-gray-400" aria-hidden="true" />
          <p>Los costos de procesamiento de Stripe se descontarán de los cobros del fraccionamiento. Fixly no retiene una comisión adicional sobre las cuotas.</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-gray-100 bg-gray-50/70 px-5 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {estado && (
            <button type="button" disabled={ocupado} onClick={() => ejecutar(true)} className={`inline-flex items-center justify-center gap-2 rounded-xl bg-[#1632A6] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#12298c] disabled:cursor-not-allowed disabled:opacity-50 ${foco}`}>
              {accion === 'conectar' ? <Loader2 size={17} className="motion-safe:animate-spin" aria-hidden="true" /> : <ArrowUpRight size={17} aria-hidden="true" />}
              {accion === 'conectar' ? 'Abriendo Stripe...' : conectada ? (soloEnRevision ? 'Revisar en Stripe' : necesitaCompletar ? 'Terminar configuración' : 'Revisar configuración') : 'Conectar con Stripe'}
            </button>
          )}
          <button type="button" disabled={ocupado} onClick={() => ejecutar()} className={`inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 ${foco}`}>
            <RefreshCw size={16} className={accion === 'actualizar' ? 'motion-safe:animate-spin' : ''} aria-hidden="true" />
            {accion === 'actualizar' ? 'Actualizando...' : !estado && error ? 'Reintentar consulta' : 'Actualizar estado'}
          </button>
        </div>
      </div>
    </section>
  );
}
