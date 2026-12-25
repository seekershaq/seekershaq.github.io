// Pages: newest version from the network, saved copy when offline or slow.
// Fonts: saved copy first. YouTube and everything else: untouched.
const CACHE = 'soh-v1';
const FILES = [
  "/",
  "/about-ur.html",
  "/about.html",
  "/ad-policy-ur.html",
  "/ad-policy.html",
  "/come-back-before-our-hearts-harden-ur.html",
  "/come-back-before-our-hearts-harden.html",
  "/contact-ur.html",
  "/contact.html",
  "/index-ur.html",
  "/index.html",
  "/reflections-ur.html",
  "/reflections.html",
  "/resources-ur.html",
  "/resources.html",
  "/the-book-on-the-shelf-ur.html",
  "/the-book-on-the-shelf.html",
  "/videos-ur.html",
  "/videos.html",
  "/who-am-i-ur.html",
  "/who-am-i.html",
  "/why-the-quran-ur.html",
  "/why-the-quran.html",
  "/you-were-not-created-for-nothing-ur.html",
  "/you-were-not-created-for-nothing.html",
  "/styles.css",
  "/copy.js",
  "/pwa.js",
  "/favicon.svg",
  "/icon-192.png",
  "/manifest.webmanifest"
];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('soh-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function save(req, res) {
  if (res.ok || res.type === 'opaque') await (await caches.open(CACHE)).put(req, res.clone());
  return res;
}

async function page(req) {
  const net = fetch(req).then(res => save(req, res));
  net.catch(() => {});
  const old = await caches.match(req, { ignoreSearch: true });
  if (old) {
    const slow = new Promise(r => setTimeout(() => r(old), 4000));
    return Promise.race([net.catch(() => old), slow]);
  }
  return net.catch(async err => {
    if (req.mode === 'navigate') return caches.match('/index.html');
    throw err;
  });
}

async function font(req) {
  return (await caches.match(req)) || save(req, await fetch(req));
}

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.origin === location.origin) e.respondWith(page(e.request));
  else if (FONT_HOSTS.includes(url.hostname)) e.respondWith(font(e.request));
});
