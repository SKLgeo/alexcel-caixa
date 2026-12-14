// SKL Caixa — service worker: guarda as telas para abrir rápido e funcionar como aplicativo.
// Os dados (Supabase) nunca passam por aqui. O gerar.js troca a versão a cada publicação.
const CACHE = "sklcx-alexcel-1.0.1-mxmm2t77";
self.addEventListener("install", (e) => { self.skipWaiting(); });
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("sklcx-alexcel-") && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    try {
      const r = await fetch(req, { cache: "no-store" });
      if (r.ok) { const c = await caches.open(CACHE); c.put(req, r.clone()); }
      return r;
    } catch {
      const c = await caches.match(req, { ignoreSearch: true });
      return c || Response.error();
    }
  })());
});
