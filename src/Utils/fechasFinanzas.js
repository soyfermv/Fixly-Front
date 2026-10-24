// Vencimientos son fechas de calendario; pagos son instantes en hora de México.
export function fechaFinanciera(valor, soloFecha = false) {
  if (!valor) return '---';
  if (soloFecha || /^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    const [anio, mes, dia] = String(valor).slice(0, 10).split('-');
    return `${dia}/${mes}/${anio}`;
  }
  const fecha = new Date(valor);
  return Number.isNaN(fecha.getTime()) ? '---' : fecha.toLocaleDateString('es-MX', { timeZone: 'America/Mexico_City' });
}
