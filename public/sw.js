/**
 * Baby John - Service Worker (PWA & TWA Compliance)
 * Cache de assets estáticos offline, notificações em segundo plano e ciclo de vida.
 */

const CACHE_NAME = 'babyjohn-v3';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg',
];

// Instalação do SW: pré-cache de assets essenciais para funcionamento offline
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        console.warn('Aviso no pré-cache de assets offline:', err);
      });
    })
  );
  self.skipWaiting();
});

// Ativação do SW: limpeza de caches antigos
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    }).then(() => self.clients.claim())
  );
});

// Estratégia de fetch
// - Páginas (navegação) e arquivos sem hash: rede primeiro, cache só se estiver offline.
//   Assim uma versão nova aparece no próximo carregamento, e não uma depois.
// - Arquivos do build com hash no nome (/assets/*): cache primeiro, porque nunca mudam.
// - Servidor de desenvolvimento do Vite (/src, /node_modules, /@vite...): sem cache.
const DEV_PREFIXES = ['/@vite', '/@react-refresh', '/@fs', '/@id', '/src/', '/node_modules/'];

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (DEV_PREFIXES.some((p) => url.pathname.startsWith(p))) return;

  const isHashedAsset = url.pathname.startsWith('/assets/');

  if (isHashedAsset) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(event.request).then(
          (cached) =>
            cached ||
            fetch(event.request).then((res) => {
              if (res && res.status === 200 && res.type === 'basic') cache.put(event.request, res.clone());
              return res;
            })
        )
      )
    );
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(event.request).then(
          (cached) =>
            cached ||
            (event.request.mode === 'navigate' ? caches.match('/index.html').then((r) => r || caches.match('/')) : undefined)
        )
      )
  );
});

// Listener de mensagens do frontend (React)
self.addEventListener('message', (event) => {
  if (!event.data) return;

  if (event.data.type === 'SHOW_NOTIFICATION') {
    const { title, options } = event.data;
    const notificationOptions = {
      icon: '/icon.svg',
      badge: '/icon.svg',
      vibrate: [200, 100, 200, 100, 300],
      tag: options?.tag || 'babyjohn-alert',
      renotify: true,
      requireInteraction: false,
      data: {
        url: '/',
        dateOfArrival: Date.now(),
        ...options?.data,
      },
      ...options,
    };

    self.registration.showNotification(title || 'Baby John', notificationOptions);
  }
});

// Clique na notificação na tela de bloqueio ou central de notificações
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const targetUrl = event.notification.data?.url || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if ('focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
