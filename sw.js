// Only public web assets. User data and external requests are never cached here.
const CACHE = "notums-ui-v20";
const modules = ["paper","agenda","solve","studio","ink","nook","study","transfer"];
const shell = new Set(["/","/index.html","/app.js","/sources.js","/app.css","/config.js",
  "/manifest.webmanifest","/pdf.worker.min.js","/icon-180.png","/icon-192.png","/archive.js","/transfer-pages.js",
  "/icon-512.png","/icon-maskable.png",
  ...modules.flatMap(name => ["/"+name+".js","/"+name+".css"])]);
self.addEventListener("install", event => {
  // Leave an open editor alone while this version waits to activate.
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll([...shell])));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key =>
    key === "notatolyesi-v1" || key.startsWith("notatolyesi-paper-") ||
    (key.startsWith("notums-ui-") && key !== CACHE)
  ).map(key => caches.delete(key)))));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin ||
      url.search || request.headers.has("authorization") || request.headers.has("range")) return;
  if (!shell.has(url.pathname) && !/^\/(assets|fonts)\/.+\.woff2?$/i.test(url.pathname)) return;
  event.respondWith((async () => {
    let res;
    try { res = await fetch(request); }
    catch (error) {
      const cached = await caches.match(request, {cacheName:CACHE});
      if (cached) return cached;
      throw error;
    }
    if (res.status === 200 && !res.redirected && !/no-store|private/i.test(res.headers.get("cache-control") || "")) {
      const copy = res.clone();
      event.waitUntil(caches.open(CACHE).then(cache => cache.put(request,copy)).catch(()=>{}));
    }
    return res;
  })());
});
