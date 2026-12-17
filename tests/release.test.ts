import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash, webcrypto } from 'node:crypto';
import { runInNewContext } from 'node:vm';

const template = readFileSync('public/sw.js', 'utf8');
const scope = 'https://example.invalid/taipei-free-wifi-map/';
type Descriptor = { sha256: string; bytes: number; required: boolean };
type Release = { id: string; artifacts: Record<string, Descriptor> };
function release(id: string): Release {
  return {
    id,
    artifacts: Object.fromEntries(
      ['index.html', 'data/wifi-hotspots.json', 'data/wifi-policy/snapshot.json'].map((path) => {
        const content = id + ':' + path;
        return [
          path,
          {
            sha256: createHash('sha256').update(content).digest('hex'),
            bytes: Buffer.byteLength(content),
            required: !path.includes('wifi-policy'),
          },
        ];
      }),
    ),
  };
}
class Cache {
  entries = new Map<string, Response>();
  async match(key: string) {
    return this.entries.get(key)?.clone();
  }
  async put(key: string, value: Response) {
    this.entries.set(key, value.clone());
  }
}
type LifeEvent = {
  waitUntil?: (p: Promise<void>) => void;
  respondWith?: (p: Promise<Response>) => void;
  request?: { url: string; method: string; mode: string };
};
function worker(
  r: Release,
  cacheMap: Map<string, Cache>,
  network: { id: string; fail?: string; calls: string[] },
) {
  const listeners = new Map<string, (event: LifeEvent) => void>();
  runInNewContext(
    template.replace(/\/\*__RELEASE__\*\/\s*null/, () => JSON.stringify(r)),
    {
      URL,
      Response,
      crypto: webcrypto,
      Uint8Array,
      self: {
        registration: { scope },
        addEventListener: (name: string, fn: (event: LifeEvent) => void) => listeners.set(name, fn),
      },
      caches: {
        open: async (name: string) => {
          if (!cacheMap.has(name)) cacheMap.set(name, new Cache());
          return cacheMap.get(name);
        },
        delete: async (name: string) => cacheMap.delete(name),
        keys: async () => [...cacheMap.keys()],
      },
      fetch: async (url: string) => {
        const path = url.slice(scope.length);
        network.calls.push(path);
        return network.fail === path
          ? new Response('corrupt')
          : new Response(network.id + ':' + path);
      },
    },
  );
  return {
    async life(name: 'install' | 'activate') {
      let promise: Promise<void> | undefined;
      listeners.get(name)?.({
        waitUntil: (p) => {
          promise = p;
        },
      });
      assert.ok(promise);
      return promise;
    },
    async get(path: string) {
      let promise: Promise<Response> | undefined;
      listeners.get('fetch')?.({
        request: { url: scope + path, method: 'GET', mode: 'same-origin' },
        respondWith: (p) => {
          promise = p;
        },
      });
      assert.ok(promise);
      return promise;
    },
  };
}
test('real worker stages verified core; interruption cannot evict a complete prior edition', async () => {
  const caches = new Map<string, Cache>();
  const oldNetwork = { id: 'old', calls: [] as string[] };
  const old = worker(release('old'), caches, oldNetwork);
  await old.life('install');
  await old.life('activate');
  assert.deepEqual(oldNetwork.calls, ['index.html', 'data/wifi-hotspots.json']);
  for (const fail of ['index.html', 'data/wifi-hotspots.json']) {
    const network = { id: 'new', fail, calls: [] as string[] };
    const next = worker(release('new'), caches, network);
    await assert.rejects(next.life('install'));
    assert.deepEqual([...caches.keys()], ['taipei-wifi-release-old']);
    assert.equal(await (await old.get('index.html')).text(), 'old:index.html');
  }
  const network = { id: 'new', calls: [] as string[] };
  const next = worker(release('new'), caches, network);
  await next.life('install');
  assert.equal(caches.size, 2);
  assert.equal(await (await old.get('index.html')).text(), 'old:index.html');
  await next.life('activate');
  assert.equal(caches.size, 1);
  assert.equal(
    await (await next.get('data/wifi-hotspots.json')).text(),
    'new:data/wifi-hotspots.json',
  );
  network.id = 'wrong';
  assert.equal((await next.get('data/wifi-policy/snapshot.json')).type, 'error');
  network.id = 'new';
  assert.equal(
    await (await next.get('data/wifi-policy/snapshot.json')).text(),
    'new:data/wifi-policy/snapshot.json',
  );
});
/** Exhaustive finite-state safety model: stage, verify, fail, close old clients, activate. */
test('exhaustive bounded release model maintains active completeness and client consistency', () => {
  type State = { active: 0 | 1; staged: 0 | 1 | 2; waiting: boolean; oldClient: boolean };
  const start: State = { active: 0, staged: 0, waiting: false, oldClient: true };
  const queue = [start],
    seen = new Set<string>();
  while (queue.length) {
    const s = queue.pop()!;
    const k = JSON.stringify(s);
    if (seen.has(k)) continue;
    seen.add(k);
    assert.ok(!s.waiting || s.staged === 2);
    assert.ok(s.active === 0 || (!s.oldClient && s.staged === 2));
    if (s.active === 0) {
      if (!s.waiting && s.staged < 2) queue.push({ ...s, staged: (s.staged + 1) as 1 | 2 });
      if (!s.waiting) queue.push({ ...s, staged: 0 });
      if (s.staged === 2) queue.push({ ...s, waiting: true });
      if (s.oldClient) queue.push({ ...s, oldClient: false });
      if (s.waiting && !s.oldClient) queue.push({ ...s, active: 1, waiting: false });
    }
  }
  assert.equal(seen.size, 9);
});
