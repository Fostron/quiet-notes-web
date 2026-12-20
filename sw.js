// Each project on a github.io host may have its own offline application.
const scope = self.registration.scope
const prefix = 'quiet-notes:' + scope
const cacheName = prefix + "27f22648f616cf22"
const files = ["index.html","register.js","manifest.webmanifest","icon-192.png","icon-512.png","assets/index-3BaEggz7.js","assets/index-Cf9KIUw5.css"].map((name) => new URL(name, scope).href)
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) =>
        cache.addAll(files.map((url) => new Request(url, { cache: 'reload' }))),
      ),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(
        keys
          .filter((key) => key.startsWith(prefix) && key !== cacheName)
          .map((key) => caches.delete(key)),
      )
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'GET' || !url.href.startsWith(scope)) return
  url.search = ''
  url.hash = ''
  const key = url.href === scope ? scope + 'index.html' : url.href
  if (!files.includes(key)) return
  event.respondWith(
    caches
      .open(cacheName)
      .then(async (cache) => (await cache.match(key)) ?? fetch(event.request)),
  )
})

// Activate only when the user chooses to update after saving their edits.
self.addEventListener('message', (event) => {
  if (event.data === 'quiet:version') event.ports[0]?.postMessage({"version":"0.1.1","build":"3f978e13"})
  if (event.data === 'quiet:activate') event.waitUntil(self.skipWaiting())
})
