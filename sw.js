// Each project on a github.io host may have its own offline application.
const scope = self.registration.scope
const prefix = 'quiet-notes:' + scope
const cacheName = prefix + "0256dbe935e5ce91"
const release = {"version":"0.4.1","build":"2ef0ea3e"}
const files = ["index.html","register.js","manifest.webmanifest","icon-192.png","icon-512.png","assets/Board-JSG9o0Oj.js","assets/Graph-CyZTw6Py.js","assets/Switcher-C1dovk0c.js","assets/index-BXp0Pd8f.js","assets/index-DLf_B9kr.css","assets/io-bJllVV-5.js"].map((name) => new URL(name, scope).href)
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      // Never pair an older HTML response from the CDN with new hashed assets.
      const cache = await caches.open(cacheName)
      const index = new URL('index.html', scope).href
      const shell = await fetch(index + '?v=' + release.build, {
        cache: 'no-store',
      })
      if (
        !shell.ok ||
        !(await shell.clone().text()).includes(
          'name="quiet-build" content="' + release.build + '"',
        )
      )
        throw Error('Inconsistent app shell')
      await cache.addAll(
        files
          .filter((url) => url !== index)
          .map(
            (url) =>
              new Request(url + '?v=' + release.build, { cache: 'reload' }),
          ),
      )
      await cache.put(index, shell)
    })(),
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
      .then(
        async (cache) =>
          (await cache.match(key, { ignoreSearch: true })) ??
          fetch(event.request),
      ),
  )
})

// Activate only when the user chooses to update after saving their edits.
self.addEventListener('message', (event) => {
  if (event.data === 'quiet:version') event.ports[0]?.postMessage(release)
  if (event.data === 'quiet:activate') event.waitUntil(self.skipWaiting())
})
