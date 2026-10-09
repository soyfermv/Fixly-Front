import axios from 'axios';

// Función para convertir la VAPID key de Base64 a Uint8Array (requerido por el navegador)
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export const subscribeToPushNotifications = async () => {
  try {
    // 1. Verificar soporte en el navegador
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      console.warn('Las notificaciones Push no están soportadas en este navegador.');
      return false;
    }

    // 2. Pedir permiso al usuario
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      console.log('El usuario denegó los permisos de notificación.');
      return false;
    }

    // 3. Obtener el Service Worker activo
    const registration = await navigator.serviceWorker.ready;

    // 4. Obtener la clave pública VAPID desde el backend
    const { data } = await axios.get('/api/vapid-public-key');
    const applicationServerKey = urlBase64ToUint8Array(data.publicKey);

    // 5. Crear la suscripción Push en el navegador
    let subscription = await registration.pushManager.getSubscription();
    
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: applicationServerKey
      });
    }

    // 6. Enviar la suscripción a Laravel
    await axios.post('/api/push/subscribe', subscription);
    console.log('Dispositivo suscrito a notificaciones WebPush con éxito.');
    return true;

  } catch (error) {
    console.error('Error al suscribir a notificaciones push:', error);
    return false;
  }
};