// Feature #100 — PWA Service Worker
const CACHE_NAME = 'appointmed-v1';
const STATIC_ASSETS = ['/', '/index.html', '/manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(STATIC_ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.url.includes('/api/')) {
    // Network-first for API calls
    e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
    return;
  }
  // Cache-first for static assets
  e.respondWith(caches.match(e.request).then(cached => cached || fetch(e.request).then(resp => {
    if (resp.status === 200) caches.open(CACHE_NAME).then(c => c.put(e.request, resp.clone()));
    return resp;
  })));
});

// Feature #63 — Push notification handler
self.addEventListener('push', e => {
  const data = e.data?.json() || { title: 'AppointMed', body: 'You have a notification' };
  e.waitUntil(self.registration.showNotification(data.title, {
    body:    data.body,
    icon:    '/icon-192.png',
    badge:   '/icon-192.png',
    tag:     data.tag || 'appointmed',
    data:    data.url ? { url: data.url } : undefined,
    actions: [{ action: 'view', title: 'View' }, { action: 'dismiss', title: 'Dismiss' }]
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  if (e.action === 'view' && e.notification.data?.url)
    e.waitUntil(clients.openWindow(e.notification.data.url));
});
