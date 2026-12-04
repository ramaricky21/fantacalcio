const scope = self.registration.scope;
const prefix = 'fantacalcio-pwa:' + scope + ':';
const cacheName = prefix + 'v1';
const core = ["./assets/app.js?v=20261007-2", "./assets/app.js?v=20261007-4", "./assets/logos/default-logo.svg", "./assets/pwa-register.js", "./assets/pwa/apple-touch-icon.png", "./assets/pwa/icon-192.png", "./assets/pwa/icon-512.png", "./assets/pwa/icon-maskable-512.png", "./assets/style.css?v=20261007-2", "./assets/style.css?v=20261007-4", "./data/fantacalcio.json", "./index.html", "./league.html", "./manifest.webmanifest", "./offline.html", "./team.html"];
const logos = ["./assets/logos/default-logo.svg", "./assets/logos/team_6_1.jpeg", "./assets/logos/team_6_1.png", "./assets/logos/team_6_10.jpeg", "./assets/logos/team_6_10.png", "./assets/logos/team_6_11.jpeg", "./assets/logos/team_6_12.jpeg", "./assets/logos/team_6_13.jpeg", "./assets/logos/team_6_3.jpeg", "./assets/logos/team_6_3.png", "./assets/logos/team_6_4.jpeg", "./assets/logos/team_6_5.png", "./assets/logos/team_6_6.jpeg", "./assets/logos/team_6_7.jpeg", "./assets/logos/team_6_8.jpeg", "./assets/logos/team_6_9.png"];
const absolute = path => new URL(path, scope).href;
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(core.map(path => new Request(absolute(path), {cache:'reload'})));
    await Promise.allSettled(logos.map(path => cache.add(new Request(absolute(path), {cache:'reload'}))));
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await Promise.all((await caches.keys()).filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  const url = new URL(request.url);
  const relative = url.pathname.slice(new URL(scope).pathname.length);
  if (request.mode !== 'navigate' && !/^(assets\/|data\/fantacalcio\.json$|manifest\.webmanifest$)/.test(relative)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const page = request.mode === 'navigate' && ['', 'index.html', 'league.html', 'team.html'].includes(relative);
    const key = page ? absolute(relative || 'index.html') : request;
    try {
      const response = await fetch(request, {cache:'no-store'});
      if (response.ok) { try { await cache.put(key, response.clone()); } catch (_) {} }
      if (response.ok || response.status < 500) return response;
    } catch (_) {}
    return (await cache.match(key)) || (request.mode === 'navigate' ? await cache.match(absolute('offline.html')) : undefined) || Response.error();
  })());
});
