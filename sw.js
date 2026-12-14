/* OPEN LANGUAGE service worker
   - shell (index.html + whatever it references) precached at install
   - navigations: network-first, cache fallback
   - bundle and stylesheet: network-first, cache fallback (a deploy is never pinned)
   - other same-origin assets: cache-first, network fill
*/
const CACHE = 'open-language-v3'

const SHELL = ['./', './index.html', './manifest.webmanifest']

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE)
      const put = async (url) => {
        try {
          const res = await fetch(url, { cache: 'no-store' })
          if (res && (res.ok || res.type === 'opaque')) await cache.put(url, res)
        } catch (err) {
          /* a missing file must not break the install */
        }
      }
      for (const url of SHELL) await put(url)
      try {
        const res = await fetch('./index.html', { cache: 'no-store' })
        if (res && res.ok) {
          const html = await res.clone().text()
          await cache.put('./index.html', res)
          const found = new Set()
          const re = /(?:src|href)="(\.\/[^"]+)"/g
          let m
          while ((m = re.exec(html)) !== null) {
            if (/\.(js|css|svg|png|webmanifest)$/.test(m[1])) found.add(m[1])
          }
          for (const url of found) await put(url)
        }
      } catch (err) {
        /* offline at install time: keep whatever we have */
      }
      await self.skipWaiting()
    })()
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
      await self.clients.claim()
    })()
  )
})

const isCode = (path) => /\.(js|css)$/.test(path)

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== location.origin) return

  if (req.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const res = await fetch(req)
          if (res && res.ok) {
            const cache = await caches.open(CACHE)
            cache.put('./index.html', res.clone())
          }
          return res
        } catch (err) {
          const cached = (await caches.match('./index.html')) || (await caches.match('./'))
          return cached || Response.error()
        }
      })()
    )
    return
  }

  if (isCode(url.pathname)) {
    event.respondWith(
      (async () => {
        try {
          const res = await fetch(req)
          if (res && res.ok) {
            const cache = await caches.open(CACHE)
            cache.put(req, res.clone())
          }
          return res
        } catch (err) {
          const cached = await caches.match(req)
          return cached || Response.error()
        }
      })()
    )
    return
  }

  event.respondWith(
    (async () => {
      const cached = await caches.match(req)
      if (cached) return cached
      try {
        const res = await fetch(req)
        if (res && res.ok) {
          const cache = await caches.open(CACHE)
          cache.put(req, res.clone())
        }
        return res
      } catch (err) {
        return Response.error()
      }
    })()
  )
})
