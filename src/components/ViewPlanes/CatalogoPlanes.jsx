import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPlanes } from '../../services/authServiceTemp';
import { beneficiosPlan, getSuscripcion, precioPlan } from '../../services/suscripcion';
import { usePlan } from '../../context/PlanContext';

export default function CatalogoPlanes({ onClose }) {
  const navigate = useNavigate();
  const [planes, setPlanes] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [estado, setEstado] = useState(null);
  const { inicializarPlan } = usePlan();

  useEffect(() => {
    let activo = true;
    Promise.all([getPlanes(), getSuscripcion()]).then(([catalogo, actual]) => {
      if (!activo) return;
      setPlanes(catalogo.data);
      setEstado(actual.data);
      inicializarPlan(actual.data.plan);
    })
      .catch(() => { if (activo) setError('No se pudieron cargar los planes. Intenta nuevamente.'); })
      .finally(() => { if (activo) setLoading(false); });
    return () => { activo = false; };
  }, [inicializarPlan]);

  const suscripcion = estado?.suscripcion;
  const vigente = suscripcion?.pagado_hasta && new Date(suscripcion.pagado_hasta) > new Date();
  const contratada = suscripcion && (vigente || !['canceled', 'incomplete_expired'].includes(suscripcion.estado));
  const pendiente = estado?.checkout_pendiente;

  const accionPlan = (plan) => {
    if (Number(plan.id) === Number(estado?.plan?.id)) {
      return { texto: 'Plan actual', deshabilitado: true };
    }
    if (estado?.mejora_pendiente) {
      return { texto: 'Ver mejora pendiente', destino: '/pago-suscripcion' };
    }
    if (contratada && Number(plan.precio) > Number(estado.plan?.precio)) {
      return { texto: 'Mejorar plan', destino: `/pago-suscripcion?plan=${plan.id}` };
    }
    if (contratada) {
      return { texto: 'Administrar suscripción', destino: '/pago-suscripcion' };
    }
    if (pendiente) {
      return Number(plan.id) === Number(pendiente.id_plan)
        ? { texto: 'Retomar contratación', destino: `/pago-suscripcion?plan=${plan.id}` }
        : { texto: 'Otra contratación pendiente', deshabilitado: true };
    }
    return Number(plan.precio) > 0
      ? { texto: 'Contratar con tarjeta', destino: `/pago-suscripcion?plan=${plan.id}` }
      : { texto: 'Plan gratuito', deshabilitado: true };
  };

  const continuar = (accion) => {
    if (accion.deshabilitado || !accion.destino) return;
    onClose?.();
    navigate(accion.destino);
  };

  return (
    <div className="w-full max-w-5xl text-white">
      <div className="text-center mb-8">
        <p className="text-blue-300 text-sm mb-2">Planes de Fixly</p>
        <h1 className="text-3xl font-bold">Elige el plan de tu fraccionamiento</h1>
        <p className="text-gray-300 mt-3">Precios en MXN. Los planes de pago se renuevan automáticamente cada mes.</p>
      </div>
      {loading && <p role="status" className="text-center">Cargando planes...</p>}
      {error && <p role="alert" className="text-red-300 text-center">{error}</p>}
      <div className="grid gap-5 md:grid-cols-3">
        {planes.map((plan) => {
          const accion = accionPlan(plan);
          const actual = Number(plan.id) === Number(estado?.plan?.id);
          return (
          <article key={plan.id} className={`rounded-2xl border ${actual ? 'border-blue-400 bg-blue-950/40' : 'border-white/20 bg-white/5'} p-6 flex flex-col`}>
            <h2 className="text-xl font-semibold">{plan.nombre}</h2>
            <p className="text-3xl font-bold mt-4">{precioPlan(plan.precio)}</p>
            {Number(plan.precio) > 0 && <p className="text-gray-300 text-sm">MXN / mes</p>}
            <p className="text-gray-300 mt-4 mb-5 text-sm">{plan.descripcion}</p>
            <ul className="space-y-2 text-sm text-gray-200 flex-1">
              {beneficiosPlan(plan).map((beneficio) => <li key={beneficio}>✓ {beneficio}</li>)}
            </ul>
            <button type="button" disabled={accion.deshabilitado || loading || !estado} onClick={() => continuar(accion)} className="mt-6 rounded-xl bg-blue-600 enabled:hover:bg-blue-500 px-4 py-3 font-semibold disabled:opacity-60 disabled:cursor-not-allowed">
              {accion.texto}
            </button>
          </article>
        );
        })}
      </div>
      <div className="text-center mt-6">
        <button type="button" className="text-blue-200 underline" onClick={() => { onClose?.(); navigate('/pago-suscripcion'); }}>
          Administrar mi suscripción y ver pagos
        </button>
        <p className="text-xs text-gray-400 mt-3">Para dejar un plan de pago, cancela su renovación desde la administración de tu suscripción.</p>
      </div>
    </div>
  );
}
