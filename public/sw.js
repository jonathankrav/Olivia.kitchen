const VERSION = 'v1'
const ASSETS = 'olv-assets-' + VERSION
const PAGES = 'olv-pages-' + VERSION
const PRIVATE = ['/app', '/orders', '/shopping', '/menus', '/dishes', '/kniga']

function isPrivate(pathname) {
  return PRIVATE.some(prefix => pathname === prefix || pathname.startsWith(prefix + '/') || pathname.startsWith(prefix + '_'))
}

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.filter(name => name !== ASSETS && name !== PAGES).map(name => caches.delete(name)))
    await self.clients.claim()
  })())
})

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms)
    promise.then(value => { clearTimeout(timer); resolve(value) }, error => { clearTimeout(timer); reject(error) })
  })
}

async function networkFirst(request) {
  const cache = await caches.open(PAGES)
  try {
    const response = await withTimeout(fetch(request), 5000)
    if (response.ok && response.type === 'basic') cache.put(request.url, response.clone())
    return response
  } catch (error) {
    const cached = (await cache.match(request.url)) || (await cache.match(request.url, { ignoreSearch: true }))
    if (cached) return cached
    return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Нет сети</title><body style="font:16px system-ui;padding:24px"><h1>Нет сети</h1><p>Эта страница ещё не сохранена на телефоне. Откройте её один раз при подключении к интернету.</p><p><a href="/app">На главную</a></p>', { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } })
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(ASSETS)
  const cached = await cache.match(request)
  if (cached) return cached
  const response = await fetch(request)
  if (response.ok) cache.put(request, response.clone())
  return response
}

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (request.mode === 'navigate' && isPrivate(url.pathname)) {
    event.respondWith(networkFirst(request))
    return
  }
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(cacheFirst(request))
  }
})

self.addEventListener('push', event => {
  let data = {}
  try { data = event.data ? event.data.json() : {} } catch (error) { data = {} }
  event.waitUntil(self.registration.showNotification(data.title || 'Olivia’s Kitchen', {
    body: data.body || '',
    icon: '/favicon-192.png',
    badge: '/favicon-192.png',
    data: { url: data.url || '/app' },
  }))
})

self.addEventListener('notificationclick', event => {
  event.notification.close()
  const target = (event.notification.data && event.notification.data.url) || '/app'
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    for (const client of windows) {
      if ('focus' in client) {
        await client.focus()
        if ('navigate' in client) await client.navigate(target)
        return
      }
    }
    await self.clients.openWindow(target)
  })())
})
