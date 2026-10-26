import { cleanupOutdatedCaches, precacheAndRoute, createHandlerBoundToURL } from 'workbox-precaching';
import { registerRoute, NavigationRoute } from 'workbox-routing';
import { CacheFirst, StaleWhileRevalidate } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';

// Activar la actualización únicamente al confirmarla el usuario.
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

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
  ({ url, request }) => url.origin === self.location.origin && request.destination === 'image' && (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/pwa-')),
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
  ({ url, request }) => url.origin === self.location.origin && ['script', 'style'].includes(request.destination) && url.pathname.startsWith('/assets/'),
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

  let data = {};
  try { data = event.data ? event.data.json() : {}; }
  catch { data = { body: event.data.text() }; }
  const title = data.title || 'Notificación de Fixly';
  const options = {
    body: data.body || 'Tienes un nuevo aviso en la plataforma.',
    icon: data.icon || '/pwa-192x192.png',
    badge: data.badge || '/pwa-192x192.png',
    data: data.data || { url: '/' },
    actions: data.actions || [],
    ...(data.tag ? { tag: data.tag, renotify: false } : {})
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || '/', self.location.origin);
  if (target.origin !== self.location.origin) return;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const current = windows.find(client => new URL(client.url).origin === target.origin);
    if (current) { await current.navigate(target.href); return current.focus(); }
    return self.clients.openWindow(target.href);
  })());
});
