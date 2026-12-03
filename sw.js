/* Sổ xét nghiệm — service worker: chạy offline + nhận file chia sẻ (Android) */
const VERSION = 'sxn-2026-12-03-2';
const SHELL = ['./', 'index.html', 'catalog.js', 'info.js', 'units.js', 'reader.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'lib/pdf/pdf.min.js', 'lib/pdf/pdf.worker.min.js'];
const LIB = 'sxn-lib-1'; // thư viện lớn (bộ nhận chữ), lưu khi dùng lần đầu

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); // 'reload': không lấy bản cũ trong bộ nhớ đệm của trình duyệt
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== LIB).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('so-xet-nghiem', 2); // trùng DBVER trong index.html
    r.onupgradeneeded = () => { const d = r.result; for (const n of ['members', 'visits', 'tests', 'files', 'meta', 'inbox', 'rx', 'appts', 'imaging']) if (!d.objectStoreNames.contains(n)) d.createObjectStore(n, { keyPath: 'id' }); };
    r.onsuccess = () => { const d = r.result; d.onversionchange = () => d.close(); res(d); }; r.onerror = () => rej(r.error);
  });
}
async function receiveShare(req) {
  try {
    const fd = await req.formData();
    const files = fd.getAll('files').filter(f => f && typeof f === 'object' && f.size);
    const d = await idb();
    await new Promise((res, rej) => {
      const t = d.transaction('inbox', 'readwrite'), s = t.objectStore('inbox');
      files.forEach((f, i) => s.put({ id: 'in_' + Date.now() + '_' + i, t: Date.now() + i, name: f.name, type: f.type, blob: f }));
      t.oncomplete = res; t.onerror = () => rej(t.error);
    });
    d.close();
  } catch (e) { /* vẫn mở app */ }
  return Response.redirect(new URL('./?share=1', self.registration.scope).href, 303);
}

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.method === 'POST' && url.pathname.endsWith('/share-target')) { e.respondWith(receiveShare(req)); return; }
  if (req.method !== 'GET') return;
  if (url.pathname.includes('/lib/tesseract/') || url.pathname.includes('/lib/lang/')) {
    e.respondWith(caches.open(LIB).then(async c => {
      const hit = await c.match(req); if (hit) return hit;
      const res = await fetch(req); if (res.ok) c.put(req, res.clone()); return res;
    }));
    return;
  }
  if (url.pathname.includes('/gioi-thieu/')) return; // trang giới thiệu: luôn lấy từ mạng
  if (req.mode === 'navigate') {
    e.respondWith(caches.open(VERSION).then(async c => {
      const hit = await c.match('index.html');
      const net = fetch(req).then(r => { if (r.ok) c.put('index.html', r.clone()); return r; }).catch(() => null);
      return hit || (await net) || new Response('Không có mạng', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }));
    return;
  }
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => null);
    return hit || (await net) || new Response('', { status: 504 });
  }));
});
