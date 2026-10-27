import AsyncButton from "../AsyncButton";
import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CreditCard, Lock } from 'lucide-react';
import { getPlanes } from '../../services/authServiceTemp';
import { abrirPortal, contratarPlan, getSuscripcion, reconciliarSuscripcion, precioPlan } from '../../services/suscripcion';
import MejoraPlan from './MejoraPlan';
import { usePlan } from '../../context/usePlan';

const estados = {
  active: 'Activa', past_due: 'Pago pendiente', unpaid: 'Pago pendiente', canceled: 'Cancelada',
  incomplete: 'Pendiente de confirmación', incomplete_expired: 'Contratación vencida', trialing: 'Prueba',
};

export default function PagoSuscripcion() {
  const [params] = useSearchParams();
  const idPlan = Number(params.get('plan'));
  const resultado = params.get('resultado');
  const [planes, setPlanes] = useState([]);
  const [estado, setEstado] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const { inicializarPlan } = usePlan();

  const guardarEstado = useCallback((data) => {
    setEstado(data);
    inicializarPlan(data.plan);
    localStorage.setItem('fraccionamiento', JSON.stringify(data.fraccionamiento));
  }, [inicializarPlan]);

  useEffect(() => {
    let activo = true;
    let timer;
    let intentos = 0;
    const cargar = async () => {
      try {
        const [catalogo, actual] = await Promise.all([
          getPlanes(), resultado === 'exito' ? reconciliarSuscripcion() : getSuscripcion(),
        ]);
        if (!activo) return;
        setPlanes(catalogo.data);
        guardarEstado(actual.data);
        if (resultado === 'exito' && (actual.data.checkout_pendiente || actual.data.mejora_pendiente) && intentos++ < 10) {
          timer = setTimeout(cargar, 2500);
        }
      } catch (err) {
        if (activo) setError(err.response?.data?.message || 'No se pudo consultar tu suscripción.');
      } finally {
        if (activo) setLoading(false);
      }
    };
    cargar();
    return () => { activo = false; clearTimeout(timer); };
  }, [resultado, guardarEstado]);

  const actualizar = async () => {
    setEnviando(true);
    setError('');
    try { guardarEstado((await reconciliarSuscripcion()).data); }
    catch (err) { setError(err.response?.data?.message || 'No se pudo actualizar el estado.'); }
    finally { setEnviando(false); }
  };

  const abrir = async (accion) => {
    setEnviando(true);
    setError('');
    try {
      const { data } = await accion();
      window.location.assign(data.url);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo abrir el pago. Intenta nuevamente.');
      setEnviando(false);
    }
  };

  const elegido = planes.find((plan) => plan.id === idPlan);
  const suscripcion = estado?.suscripcion;
  const vigente = suscripcion?.pagado_hasta && new Date(suscripcion.pagado_hasta) > new Date();
  const contratada = suscripcion && (vigente || !['canceled', 'incomplete_expired'].includes(suscripcion.estado));

  const mejora = contratada && elegido && Number(elegido.precio) > Number(estado?.plan?.precio);

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#1f2c3a] to-[#0f1a25] px-4 py-10 text-white">
      <div className="max-w-3xl mx-auto space-y-6">
        <nav className="flex justify-between text-blue-200"><Link to="/seleccionar-plan">Ver planes</Link><Link to="/home">Volver al inicio</Link></nav>
        <h1 className="text-3xl font-bold">Suscripción de tu fraccionamiento a Fixly</h1>
        <p className="text-gray-300">Administra el plan que tu fraccionamiento contrata con Fixly.</p>
        {loading && <p role="status">Consultando tu suscripción...</p>}
        {error && <p role="alert" className="rounded-xl bg-red-950 p-4 text-red-200">{error}</p>}
        {resultado === 'cancelado' && <p className="text-amber-200">Saliste del pago. El plan no se activará hasta que Stripe confirme el cobro.</p>}
        {resultado === 'exito' && <p role="status" className="rounded-xl bg-blue-950 p-4">
          {vigente && !estado?.checkout_pendiente && !estado?.mejora_pendiente ? 'Tu suscripción está confirmada.' : 'Estamos esperando la confirmación del pago. Puedes actualizar el estado en unos momentos.'}
        </p>}
        {estado && <section className="rounded-2xl border border-white/20 bg-white/5 p-6 space-y-3">
          <h2 className="text-xl font-semibold">Plan actual: {estado.plan?.nombre || 'Sin plan'}</h2>
          {suscripcion ? <>
            <p>Estado: {estados[suscripcion.estado] || suscripcion.estado}</p>
            <p>Renovación automática: {suscripcion.renovacion_automatica ? 'activada' : 'desactivada'}</p>
            {suscripcion.pagado_hasta && <p>Periodo pagado hasta: {new Date(suscripcion.pagado_hasta).toLocaleString('es-MX')}</p>}
            {!vigente && <p className="text-amber-200">No hay un periodo pagado vigente. Puedes actualizar tu tarjeta desde la administración de la suscripción.</p>}
          </> : <p>El plan gratuito no requiere tarjeta.</p>}
          <div className="flex flex-wrap gap-3">
            {estado.puede_gestionar && <AsyncButton loadingLabel="Procesando..." disabled={enviando} onClick={() => abrir(abrirPortal)} className="rounded-xl bg-blue-600 px-5 py-3 disabled:opacity-50">Administrar suscripción</AsyncButton>}
            <AsyncButton loadingLabel="Procesando..." disabled={enviando} onClick={actualizar} className="rounded-xl border border-white/30 px-5 py-3 disabled:opacity-50">Actualizar estado</AsyncButton>
          </div>
          <p className="text-sm text-gray-400">Desde la administración puedes actualizar tu tarjeta, consultar recibos y cancelar la renovación.</p>
        </section>}
        {(estado?.mejora_pendiente || mejora) && <MejoraPlan key={idPlan} plan={elegido} pendiente={estado?.mejora_pendiente} onEstado={guardarEstado} onActualizar={actualizar} />}
        {elegido && Number(elegido.precio) > 0 && !mejora && !estado?.mejora_pendiente && <section className="rounded-2xl border border-blue-400/40 bg-white/5 p-6 space-y-4">
          <h2 className="text-xl font-semibold flex gap-2 items-center"><CreditCard size={22} />{elegido.nombre}</h2>
          <p className="text-3xl font-bold">{precioPlan(elegido.precio)} <span className="text-sm font-normal">MXN / mes</span></p>
          <p className="text-gray-300">Se cobrará este importe al contratar y cada mes hasta que canceles la renovación. La cancelación conserva el acceso hasta finalizar el periodo pagado.</p>
          {contratada ? <p className="text-amber-200">Este plan ya está contratado o no es una mejora. Para pasar a uno inferior, cancela la renovación y espera a que termine el periodo actual.</p> :
            <button disabled={enviando || loading || !estado} onClick={() => abrir(() => contratarPlan(elegido.id))} className="w-full rounded-xl bg-blue-600 hover:bg-blue-500 py-3 font-semibold disabled:opacity-50">
              {enviando ? 'Abriendo pago...' : 'Suscribirme con tarjeta'}
            </button>}
          <p className="text-sm text-gray-400 flex gap-2 items-center"><Lock size={16} />Ingresarás los datos de tu tarjeta directamente en Stripe.</p>
        </section>}
        {!elegido && estado?.checkout_pendiente && !contratada && <Link className="block text-blue-200 underline" to={`/pago-suscripcion?plan=${estado.checkout_pendiente.id_plan}`}>Retomar contratación pendiente</Link>}
        {estado?.pagos?.length > 0 && <section className="rounded-2xl bg-white/5 p-6 overflow-x-auto">
          <h2 className="text-xl font-semibold mb-4">Últimos pagos de la suscripción</h2>
          <table className="w-full text-sm text-left"><thead><tr><th className="p-2">Periodo</th><th className="p-2">Importe MXN</th><th className="p-2">Estado</th></tr></thead>
            <tbody>{estado.pagos.map((pago, index) => <tr key={`${pago.periodo_inicio}-${index}`} className="border-t border-white/10"><td className="p-2">{pago.periodo_inicio} — {pago.periodo_fin}</td><td className="p-2">{precioPlan(pago.monto)}</td><td className="p-2">{pago.estado}</td></tr>)}</tbody>
          </table>
        </section>}
      </div>
    </main>
  );
}
