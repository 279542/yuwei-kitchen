// Change the version with each release. Only manage this app's own cache.
const prefix = 'yuwei-kitchen:' + self.registration.scope + ':'
const cacheName = prefix + 'v1'
const files = [
  './', 'index.html', 'style.css', 'app.mjs', 'icons.mjs', 'recipes.mjs',
  'nutrition.mjs', 'brief.html', 'app.webmanifest', 'assets/mark.svg',
  'assets/wok.webp', 'assets/touch-180.png', 'assets/icon-192.png', 'assets/icon-512.png',
  ...Array.from({length: 24}, (_, i) => 'assets/i' + i + '.webp'),
  ...Array.from({length: 30}, (_, i) => 'assets/dish-' + i + '.webp')
]
const assets = new Set(files.map(path => new URL(path, self.registration.scope).href))

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll([...assets].map(url => new Request(url, {cache: 'reload'})))
  ))
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const previous = (await caches.keys()).filter(key => key.startsWith(prefix) && key !== cacheName)
    await Promise.all(previous.map(key => caches.delete(key)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  url.search = ''
  if (event.request.method !== 'GET' || !assets.has(url.href)) return
  event.respondWith((async () => {
    const hit = await caches.match(url.href, {cacheName})
    return hit || fetch(event.request)
  })())
})
