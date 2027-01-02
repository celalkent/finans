/* Derlemede vite.config.ts tarafından doldurulur. */
const SURUM = 'finans-021a89c8c06b';
const DOSYALAR = ["./","assets/fis-oku-CDIw7K7Q.js","assets/geist-cyrillic-ext-wght-normal-BOzIcAHo.woff2","assets/geist-cyrillic-wght-normal-zH2VbvRe.woff2","assets/geist-extra-wght-normal-DI-rvYuU.woff2","assets/geist-latin-ext-wght-normal-Byya5ZkJ.woff2","assets/geist-latin-wght-normal-vyGq5Bj8.woff2","assets/geist-vietnamese-wght-normal-B4mEViZ6.woff2","assets/index-CKxBxuF-.js","assets/index-aZRlQcsl.css","assets/xlsx-CC8IYjD9.js","ikon/180.png","ikon/192.png","ikon/512.png","index.html","manifest.webmanifest"];
/* Fiş okuyucu büyüktür: ilk kullanımda iner, yeni sürümlerde yeniden inmez. Okuyucunun sürümü değişince bu ad da değişmeli. */
const OKUYUCU = 'finans-ocr-7.0.0';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SURUM)
    .then(c => c.addAll(DOSYALAR.map(d => new Request(d, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(adlar => Promise.all(adlar.filter(a => a.startsWith('finans-') && a !== SURUM && a !== OKUYUCU).map(a => caches.delete(a))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  if (e.request.url.startsWith(self.registration.scope + 'ocr/')) {
    e.respondWith(caches.open(OKUYUCU).then(async c => {
      const eski = await c.match(e.request);
      if (eski) return eski;
      const yeni = await fetch(e.request);
      if (yeni.ok) await c.put(e.request, yeni.clone()).catch(() => {}); // yer yoksa her seferinde iner
      return yeni;
    }));
    return;
  }
  e.respondWith(caches.open(SURUM)
    .then(c => c.match(e.request, { ignoreSearch: true }))
    .then(y => y || fetch(e.request)));
});
