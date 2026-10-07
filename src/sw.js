import { cleanupOutdatedCaches, precacheAndRoute, createHandlerBoundToURL } from 'workbox-precaching';
import { registerRoute, NavigationRoute } from 'workbox-routing';
import { CacheFirst, StaleWhileRevalidate } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';

// Activación e instalación inmediata del Service Worker
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(clients.claim()));

// Precarga de archivos de la PWA
precacheAndRoute(self.__WB_MANIFEST || []);
cleanupOutdatedCaches();

// ==========================================
// MANEJO OFFLINE DE RUTAS SPA (REACT ROUTER)
// ==========================================
// Redirige cualquier navegación (ej: /login, /registro) al index.html precargado cuando no hay red
const handler = createHandlerBoundToURL('/index.html');
const navigationRoute = new NavigationRoute(handler, {
  // Excluir llamadas de API o archivos estáticos del fallback de navegación
  denylist: [/^\/api/, /\.[a-z0-9]+$/i],
});
registerRoute(navigationRoute);

// ==========================================
// ESTRATEGIAS DE CACHÉ
// ==========================================

// 1. Caché de imágenes (PNG, JPG, SVG, WebP, etc.)
registerRoute(
  /\.(?:png|jpg|jpeg|svg|gif|webp|ico)$/i,
  new CacheFirst({
    cacheName: 'images-cache',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 60,
        maxAgeSeconds: 30 * 24 * 60 * 60, // 30 días
      }),
    ],
  })
);

// 2. Caché de fuentes tipográficas
registerRoute(
  /\.(?:woff|woff2|eot|ttf|otf)$/i,
  new CacheFirst({
    cacheName: 'fonts-cache',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 20,
        maxAgeSeconds: 365 * 24 * 60 * 60, // 1 año
      }),
    ],
  })
);

// 3. Caché de scripts JS y estilos CSS
registerRoute(
  /\.(?:js|css)$/i,
  new StaleWhileRevalidate({
    cacheName: 'static-resources',
  })
);

// ==========================================
// EVENTOS WEBPUSH (NOTIFICACIONES)
// ==========================================
self.addEventListener('push', (event) => {
  if (!(self.Notification && self.Notification.permission === 'granted')) {
    return;
  }

  const data = event.data ? event.data.json() : {};
  const title = data.title || 'Notificación de Fixly';
  const options = {
    body: data.body || 'Tienes un nuevo aviso en la plataforma.',
    icon: data.icon || '/pwa-192x192.png',
    badge: data.badge || '/pwa-192x192.png',
    data: data.data || { url: '/' }
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const urlToOpen = event.notification.data?.url || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        if (client.url.includes(urlToOpen) && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});