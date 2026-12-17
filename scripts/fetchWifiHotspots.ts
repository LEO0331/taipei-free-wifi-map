import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { parseInventoryCsv } from '../src/lib/csv.js';
const source = JSON.parse(await readFile('data/raw/wifi-hotspots/accepted-source.json', 'utf8'));
const url =
  'https://data.taipei/api/frontstage/tpeod/dataset/resource.download?rid=549b3a9b-eb6c-4cb1-848b-8c238735e2db';
if (!process.argv.includes('--force')) {
  const bytes = await readFile(source.path);
  if (
    createHash('sha256').update(bytes).digest('hex') !== source.sha256 ||
    bytes.length !== source.bytes
  )
    throw new Error('Retained source failed verification.');
  console.log(
    'Verified retained accepted source; use --force to stage a candidate, not activate it.',
  );
} else {
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(30_000) });
  if (!response.ok || !response.body) throw new Error('Official source request failed.');
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    for (;;) {
      const next = await reader.read();
      if (next.done) break;
      length += next.value.byteLength;
      if (length > 10_000_000) throw new Error('Candidate too large.');
      chunks.push(next.value);
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
  const bytes = Buffer.concat(chunks);
  const rows = parseInventoryCsv(bytes);
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  const dir = 'data/raw/wifi-hotspots/candidates';
  await mkdir(dir, { recursive: true });
  const file = dir + '/' + sha256 + '.csv';
  await writeFile(file, bytes);
  await writeFile(
    dir + '/' + sha256 + '.json',
    JSON.stringify(
      {
        path: file,
        sha256,
        bytes: length,
        sourceUrl: url,
        retrievedAt: new Date().toISOString(),
        rows: rows.length,
        status: 'pending-review',
      },
      null,
      2,
    ),
  );
  console.log('Candidate retained for explicit schema and provenance review:', file);
}
