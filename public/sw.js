/* Build injects an immutable release descriptor. The dev template is inert. */
const RELEASE = /*__RELEASE__*/ null;
if (RELEASE) {
  const cacheName = 'taipei-wifi-release-' + RELEASE.id;
  const base = new URL(self.registration.scope);
  const urlFor = (path) => new URL(path, base).href;
  async function verified(path, descriptor) {
    const response = await fetch(urlFor(path), { cache: 'no-store', redirect: 'error' });
    if (!response.ok) throw new Error('Release request failed');
    const bytes = await response.clone().arrayBuffer();
    const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))]
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    if (bytes.byteLength !== descriptor.bytes || hash !== descriptor.sha256)
      throw new Error('Release integrity mismatch');
    return response;
  }
  self.addEventListener('install', (event) => {
    event.waitUntil(
      (async () => {
        const cache = await caches.open(cacheName);
        if (await cache.match(urlFor('__release_complete__'))) return;
        try {
          for (const [path, descriptor] of Object.entries(RELEASE.artifacts)) {
            if (descriptor.required)
              await cache.put(urlFor(path), await verified(path, descriptor));
          }
          await cache.put(urlFor('__release_complete__'), new Response(RELEASE.id));
        } catch (error) {
          await caches.delete(cacheName);
          throw error;
        }
      })(),
    );
    // No skipWaiting: existing tabs retain their original release.
  });
  self.addEventListener('activate', (event) => {
    event.waitUntil(
      (async () => {
        const cache = await caches.open(cacheName);
        if (!(await cache.match(urlFor('__release_complete__'))))
          throw new Error('Incomplete release');
        await Promise.all(
          (await caches.keys())
            .filter((key) => key.startsWith('taipei-wifi-') && key !== cacheName)
            .map((key) => caches.delete(key)),
        );
        // No clients.claim: don't change the release of an uncontrolled document.
      })(),
    );
  });
  self.addEventListener('fetch', (event) => {
    const request = event.request,
      url = new URL(request.url);
    if (
      request.method !== 'GET' ||
      url.origin !== base.origin ||
      !url.pathname.startsWith(base.pathname)
    )
      return;
    const relative = url.pathname.slice(base.pathname.length);
    const path =
      request.mode === 'navigate' && (!relative || relative === 'index.html')
        ? 'index.html'
        : relative;
    const descriptor = RELEASE.artifacts[path];
    if (!descriptor) return;
    event.respondWith(
      (async () => {
        const cache = await caches.open(cacheName);
        const cached = await cache.match(urlFor(path));
        if (cached) return cached;
        // Optional data/chunks are loaded only on use. Never fall back to another release.
        const response = await verified(path, descriptor);
        if (!path.startsWith('data/wifi-policy/')) await cache.put(urlFor(path), response.clone());
        return response;
      })().catch(() => Response.error()),
    );
  });
}
