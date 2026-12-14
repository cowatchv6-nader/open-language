/* OPEN LANGUAGE service worker
   - shell (index.html + whatever it references) precached at install
   - navigations: network-first, cache fallback
   - bundle and stylesheet: network-first, cache fallback (a deploy is never pinned)
   - other same-origin assets: cache-first, network fill
*/
const CACHE = 'open-language-v7'

const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  // the entry bundle imports these; index.html does not name them, so the
  // offline promise needs them listed here explicitly.
  './chunk-vendor.js',
  './chunk-content.js',
  './chunk-course.js',
  './chunk-talk.js',
]

/* recorded dialogue audio: real files, so they are precached like the shell.
   offline is a promise, and it covers the audio too. */
const AUDIO = [
  './audio/d01.mp3',
  './audio/d02.mp3',
  './audio/d03.mp3',
  './audio/d04.mp3',
  './audio/d05.mp3',
  './audio/d06.mp3',
  './audio/d07.mp3',
  './audio/d08.mp3',
  './audio/d09.mp3',
  './audio/d10.mp3',
  './audio/d01.b64',
  './audio/d02.b64',
  './audio/d03.b64',
  './audio/d04.b64',
  './audio/d05.b64',
  './audio/d06.b64',
  './audio/d07.b64',
  './audio/d08.b64',
  './audio/d09.b64',
  './audio/d10.b64',
  './audio/l01.b64',
  './audio/l02.b64',
  './audio/l03.b64',
  './audio/l04.b64',
  './audio/l05.b64',
  './audio/l06.b64',
  './audio/l07.b64',
  './audio/l08.b64',
  './audio/l09.b64',
  './audio/l10.b64',
  './audio/l11.b64',
  './audio/l12.b64',
  './audio/e01.b64',
  './audio/e02.b64',
  './audio/e03.b64',
  './audio/e04.b64',
  './audio/e05.b64',
  './audio/e06.b64',
  './audio/e07.b64',
  './audio/e08.b64',
  './audio/e09.b64',
  './audio/e10.b64',
  './audio/e11.b64',
  './audio/e12.b64',
  './audio/m01.b64',
  './audio/m02.b64',
  './audio/m03.b64',
  './audio/m04.b64',
  './audio/m05.b64',
  './audio/m06.b64',
  './audio/m07.b64',
  './audio/m08.b64',
  './audio/m09.b64',
  './audio/m10.b64',
  './audio/m11.b64',
  './audio/m12.b64',
  './audio/n01.b64',
  './audio/n02.b64',
  './audio/n03.b64',
  './audio/n04.b64',
  './audio/n05.b64',
  './audio/n06.b64',
  './audio/n07.b64',
  './audio/n08.b64',
  './audio/n09.b64',
  './audio/n10.b64',
  './audio/n11.b64',
  './audio/n12.b64',
  './audio/p01.b64',
  './audio/p02.b64',
  './audio/p03.b64',
  './audio/p04.b64',
  './audio/p05.b64',
  './audio/p06.b64',
  './audio/p07.b64',
  './audio/p08.b64',
  './audio/p09.b64',
  './audio/p10.b64',
  './audio/p11.b64',
  './audio/p12.b64',
  './audio/q01.b64',
  './audio/q02.b64',
  './audio/q03.b64',
  './audio/q04.b64',
  './audio/q05.b64',
  './audio/q06.b64',
  './audio/q07.b64',
  './audio/q08.b64',
  './audio/q09.b64',
  './audio/q10.b64',
  './audio/q11.b64',
  './audio/q12.b64',
  './audio/b2-r1.json',
  './audio/b2-r2.json',
  './audio/b2-s1.json',
  './audio/b2-s2.json',
  './audio/a1-unit3-a.json',
  './audio/a1-unit3-c.json',
]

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
      for (const url of AUDIO) await put(url)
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
