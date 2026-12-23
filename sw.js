// Keeps a copy of the site on the visitor's phone, so repeat visits use little data and work on poor signal.
// tools/build.sh changes VERSION on every build, which clears the old copy.
const VERSION = "20261223191840";
const CORE = ["./", "assets/logo/logo-light.svg", "assets/fonts/archivo-headings.woff2", "assets/fonts/figtree-latin-wght-normal.woff2"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function fresh(req) {
  const res = await fetch(req);
  if (res.ok) (await caches.open(VERSION)).put(req, res.clone());
  return res;
}
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  // The page itself: newest version first, saved copy if the network is down. Everything else: saved copy first.
  e.respondWith(req.mode === "navigate"
    ? fresh(req).catch(async () => (await caches.match(req, { ignoreSearch: true })) || caches.match("./"))
    : caches.match(req).then(hit => hit || fresh(req)));
});
