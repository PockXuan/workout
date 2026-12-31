// Opens from cache so it works with no signal; refreshes in the background, so an update shows on the next open.
const CACHE = 'workout'
const FILES = ['./', 'log.js?v=19', 'exercises.js?v=19', 'guides.js?v=19', 'body.js?v=19', 'icon.png']
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))))
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return
  e.respondWith((async () => {
    const cache = await caches.open(CACHE)
    const cached = await cache.match(e.request)
    const fresh = fetch(e.request, { cache: 'no-cache' }).then(async r => {
      if (r.ok) await cache.put(e.request, r.clone())
      return r
    })
    if (!cached) return fresh
    e.waitUntil(fresh.catch(() => {}))
    return cached
  })())
})
