import { useSyncExternalStore } from 'react';
const subscribe = (notify) => {
  window.addEventListener('online', notify); window.addEventListener('offline', notify);
  return () => { window.removeEventListener('online', notify); window.removeEventListener('offline', notify); };
};
export default function OfflineNotice() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine);
  return online ? null : <div role="status" className="fixed top-0 inset-x-0 z-[10000] bg-amber-100 text-amber-950 text-center text-sm p-2">Sin conexión. Para pagar o enviar reportes necesitas conectarte a internet.</div>;
}
