import api from '../services/Api';

export const pushSupported = () => window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const keyBytes = (value) => Uint8Array.from(atob((value + '='.repeat((4 - value.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const registration = async () => {
  const current = await navigator.serviceWorker.getRegistration();
  if (!current) throw new Error('Las notificaciones están disponibles en la versión publicada de Fixly.');
  if (current.active) return current;
  return Promise.race([navigator.serviceWorker.ready, new Promise((_, reject) => setTimeout(() => reject(new Error('La aplicación aún se está preparando. Intenta nuevamente.')), 10000))]);
};
export async function subscribeToPushNotifications({ requestPermission = false } = {}) {
  if (!pushSupported()) throw new Error('Este navegador no permite notificaciones. En iPhone instala Fixly en la pantalla de inicio.');
  // Solicitar permiso ?nicamente desde una acción del usuario.
  const permission = requestPermission && Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission;
  if (permission !== 'granted') throw new Error('Habilita las notificaciones para Fixly en los ajustes de tu navegador.');
  const reg = await registration();
  const { data } = await api.get('/vapid-public-key');
  if (!data.publicKey) throw new Error('Las notificaciones todav?a no están configuradas.');
  let subscription = await reg.pushManager.getSubscription();
  if (!subscription) subscription = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(data.publicKey) });
  await api.post('/push/subscribe', subscription.toJSON());
  return true;
}
export async function unsubscribeFromPushNotifications() {
  if (!pushSupported()) return;
  const reg = await navigator.serviceWorker.getRegistration();
  const subscription = await reg?.pushManager.getSubscription();
  if (!subscription) return;
  // Desactivar primero en el navegador evita avisos aunque falle la red.
  const endpoint = subscription.endpoint;
  await subscription.unsubscribe();
  await api.post('/push/unsubscribe', { endpoint });
}
