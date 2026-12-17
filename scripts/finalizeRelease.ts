import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
const root = 'dist';
async function files(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  return (
    await Promise.all(
      entries.map((e) =>
        e.isDirectory()
          ? files(path.join(dir, e.name))
          : [path.relative(root, path.join(dir, e.name)).split(path.sep).join('/')],
      ),
    )
  ).flat();
}
const digest = (v: Uint8Array | string) => createHash('sha256').update(v).digest('hex');
const html = await readFile(root + '/index.html', 'utf8');
const entry = new Set(
  [...html.matchAll(/(?:src|href)="\/taipei-free-wifi-map\/(assets\/[^"]+)"/g)].map((m) => m[1]),
);
const required = new Set([
  'index.html',
  'manifest.webmanifest',
  'icons/icon.svg',
  'data/wifi-hotspots.json',
  'data/wifi-summary.json',
  'data/conversion-report.json',
  'data-manifest.json',
  ...entry,
]);
const artifacts: Record<string, { sha256: string; bytes: number; required: boolean }> = {};
let initialGzip = 0,
  policyGzip = 0;
for (const file of (await files(root)).sort()) {
  if (file === 'sw.js' || file === 'release-manifest.json') continue;
  const bytes = await readFile(root + '/' + file);
  artifacts[file] = { sha256: digest(bytes), bytes: bytes.length, required: required.has(file) };
  if (required.has(file) && file.startsWith('assets/')) initialGzip += gzipSync(bytes).length;
  if (file.startsWith('data/wifi-policy/') && file.endsWith('snapshot.json'))
    policyGzip += gzipSync(bytes).length;
}
if ([...required].some((f) => !artifacts[f]) || entry.size < 2)
  throw new Error('Incomplete shell publication');
if (
  initialGzip > 180_000 ||
  artifacts['data/wifi-hotspots.json'].bytes > 4_000_000 ||
  policyGzip > 350_000
)
  throw new Error('Release exceeds payload budget.');
const template = await readFile('public/sw.js', 'utf8');
const release = { id: digest(JSON.stringify(artifacts) + template).slice(0, 24), artifacts };
await writeFile(root + '/release-manifest.json', JSON.stringify(release, null, 2));
const placeholder = /\/\*__RELEASE__\*\/\s*null/;
if (!placeholder.test(template)) throw new Error('Missing service worker release placeholder');
await writeFile(
  root + '/sw.js',
  template.replace(placeholder, () => JSON.stringify(release)),
);
console.log(
  JSON.stringify({
    release: release.id,
    initialGzip,
    policyGzip,
    hotspotBytes: artifacts['data/wifi-hotspots.json'].bytes,
  }),
);
