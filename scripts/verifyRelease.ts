import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, relative } from 'node:path';
import { gzipSync } from 'node:zlib';

const prefix = process.argv[2];
const expected = process.argv[3];
const localRoot = resolve('dist');
const remote = prefix ? new URL(prefix.endsWith('/') ? prefix : prefix + '/') : null;
if (remote && remote.protocol !== 'https:') throw new Error('HTTPS is required');
async function load(path: string): Promise<Buffer> {
  if (
    !/^[a-zA-Z0-9._/-]+$/.test(path) ||
    path.split('/').some((s) => !s || s === '.' || s === '..')
  )
    throw new Error('Unsafe release path');
  if (!remote) return readFile(resolve(localRoot, path));
  const res = await fetch(new URL(path, remote), {
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error('Release request failed: ' + path);
  return Buffer.from(await res.arrayBuffer());
}
const release = JSON.parse((await load('release-manifest.json')).toString()) as {
  id: string;
  artifacts: Record<string, { bytes: number; sha256: string; required: boolean }>;
};
if (!/^[a-f0-9]{24}$/.test(release.id) || (expected && release.id !== expected))
  throw new Error('Unexpected release ID');
const entries = Object.entries(release.artifacts);
for (const key of [
  'index.html',
  'manifest.webmanifest',
  'data/wifi-hotspots.json',
  'data-manifest.json',
])
  if (!release.artifacts[key]?.required) throw new Error('Missing required release file: ' + key);
let initialGzip = 0,
  policyGzip = 0;
for (const [path, descriptor] of entries) {
  const bytes = await load(path);
  if (
    bytes.length !== descriptor.bytes ||
    createHash('sha256').update(bytes).digest('hex') !== descriptor.sha256
  )
    throw new Error('Wrong release bytes: ' + path);
  if (descriptor.required && path.startsWith('assets/')) initialGzip += gzipSync(bytes).length;
  if (path.startsWith('data/wifi-policy/') && path.endsWith('snapshot.json'))
    policyGzip += gzipSync(bytes).length;
}
if (
  initialGzip > 180_000 ||
  policyGzip > 350_000 ||
  release.artifacts['data/wifi-hotspots.json'].bytes > 4_000_000
)
  throw new Error('Release budget exceeded.');
const worker = (await load('sw.js')).toString();
if (!worker.includes(JSON.stringify(release))) throw new Error('Worker release mismatch');
if (!remote) {
  const files = (await readdir(localRoot, { recursive: true, withFileTypes: true }))
    .filter((e) => e.isFile())
    .map((e) => relative(localRoot, resolve(e.parentPath, e.name)).replaceAll('\\', '/'))
    .sort();
  const allowed = [...Object.keys(release.artifacts), 'release-manifest.json', 'sw.js'].sort();
  if (JSON.stringify(files) !== JSON.stringify(allowed))
    throw new Error('Unlisted distribution files.');
}
console.log(
  'Verified release',
  release.id,
  entries.length,
  'artifacts; budgets',
  initialGzip,
  policyGzip,
);
