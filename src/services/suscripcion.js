import api from './Api';

export const getSuscripcion = () => api.get('/suscripcion');
export const reconciliarSuscripcion = () => api.post('/suscripcion/reconciliar');
export const contratarPlan = (idPlan) => api.post('/suscripcion/checkout', { id_plan: idPlan });
export const abrirPortal = () => api.post('/suscripcion/portal');
export const precioPlan = (precio) => Number(precio) === 0 ? 'Gratis' :
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(precio));
export const beneficiosPlan = (plan) => (Array.isArray(plan.features) ? plan.features : [])
  .filter((item) => item.feature && (item.feature.type === 'limit' || item.value === 'true'))
  .map((item) => item.feature.type === 'limit'
    ? `${item.feature.label}: ${Number(item.value) === -1 ? 'sin límite' : item.value}`
    : item.feature.label);

export const cotizarMejora = (idPlan) => api.post('/suscripcion/mejora/cotizar', { id_plan: idPlan });
export const confirmarMejora = (clave) => api.post('/suscripcion/mejora/confirmar', { clave });
