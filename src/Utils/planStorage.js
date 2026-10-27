const isPlan = value => value !== null && typeof value === 'object' && !Array.isArray(value);

export function readPlan(storage) {
  try {
    const raw = storage.getItem('plan');
    if (!raw) return null;
    const value = JSON.parse(raw);
    if (value === null || isPlan(value)) return value;
  } catch {
    // Un valor antiguo o incompleto no debe bloquear el inicio de la aplicación.
  }
  try { storage.removeItem('plan'); } catch { /* Almacenamiento no disponible. */ }
  return null;
}

export function savePlan(storage, value) {
  const plan = isPlan(value) ? value : null;
  try {
    if (plan) storage.setItem('plan', JSON.stringify(plan));
    else storage.removeItem('plan');
  } catch { /* El estado de React sigue funcionando sin almacenamiento. */ }
  return plan;
}
