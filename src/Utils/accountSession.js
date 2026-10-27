// El token se comparte entre pestañas: la interfaz debe actualizar la cuenta también.
export function watchAccountChanges(target, onChange) {
  let scheduled = false;
  const listener = event => {
    if (event.key !== null && event.key !== 'token' && event.key !== 'usuario') return;
    if (event.key !== null && event.oldValue === event.newValue) return;
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(onChange);
  };
  target.addEventListener('storage', listener);
  return () => target.removeEventListener('storage', listener);
}
