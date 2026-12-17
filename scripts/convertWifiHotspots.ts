import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { parseInventoryCsv } from '../src/lib/csv.js';
import { convertWifiRow, WIFI_SOURCE } from '../src/lib/conversion.js';
import { validateHotspots } from '../src/lib/datasetContracts.js';
import { buildWifiSummary } from '../src/lib/wifi.js';
import type { ConversionReport } from '../src/types.js';

const accepted = JSON.parse(await readFile('data/raw/wifi-hotspots/accepted-source.json', 'utf8'));
const inputPath = path.resolve(accepted.path);
const expectedRoot = path.resolve('data/raw/wifi-hotspots') + path.sep;
if (!inputPath.startsWith(expectedRoot) || !inputPath.endsWith('.csv'))
  throw new Error('Unsafe admitted explorer source.');
const requested = process.argv.slice(2).find((arg) => !arg.startsWith('--'));
if (requested && path.resolve(requested) !== inputPath)
  throw new Error(
    'Requested source has not been admitted. Review and update accepted-source.json first.',
  );
const bytes = await readFile(inputPath);
const hash = createHash('sha256').update(bytes).digest('hex');
if (hash !== accepted.sha256 || bytes.length !== accepted.bytes)
  throw new Error('Explorer source hash/size mismatch.');
const rows = parseInventoryCsv(bytes);
const hotspots = validateHotspots(rows.map(convertWifiRow));
const summary = buildWifiSummary(hotspots);
const report: ConversionReport = {
  sourceFile: accepted.path,
  sourceSha256: hash,
  source: WIFI_SOURCE,
  inputCount: rows.length,
  outputCount: hotspots.length,
  validCoordinateCount: summary.validCoordinateCount,
  missingCoordinateCount: hotspots.filter((h) => h.coordinateStatus === 'missing').length,
  outlierCoordinateCount: hotspots.filter((h) => h.coordinateStatus === 'outlier').length,
  taipeiCityCount: summary.taipeiCityCount,
  outsideTaipeiCount: summary.outsideTaipeiCount,
  notes: [
    'UTF-8 BOM is removed during parsing.',
    'Empty optional fields are omitted from JSON.',
    'Outside-Taipei records are retained with isTaipeiCity=false.',
    'Missing and outlier coordinates are excluded from map markers by the client.',
  ],
};
const output = 'public/data';
await mkdir(output, { recursive: true });
for (const [filename, value] of Object.entries({
  'wifi-hotspots.json': hotspots,
  'wifi-summary.json': summary,
  'conversion-report.json': report,
})) {
  const target = path.join(output, filename);
  const tmp = target + '.' + process.pid + '.tmp';
  await writeFile(tmp, JSON.stringify(value, null, 2));
  await rename(tmp, target);
}
console.log(
  'Converted ' +
    hotspots.length +
    ' admitted records, ' +
    summary.outsideTaipeiCount +
    ' outside Taipei.',
);
