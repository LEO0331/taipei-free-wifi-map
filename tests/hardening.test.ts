import test from 'node:test';
import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import { readFile } from 'node:fs/promises';
import { parseCsv, safeCsvCell } from '../src/lib/csv.js';
import { validateDistrictGeometry } from '../src/lib/geometryContract.js';
import { validateHotspots } from '../src/lib/datasetContracts.js';
import { calculateDistanceMeters, makeCoordinates } from '../src/lib/wifi.js';
import { assertNoRawContacts, publicFacility } from '../src/lib/publication.js';
import {
  runGeographicScenario,
  defaultGeographicSettings,
} from '../src/lib/wifiGeographicScenarios.js';
import {
  validateGeographicManifest,
  validateGeographicSnapshot,
} from '../src/lib/wifiGeographicPolicy.js';
const raw = JSON.parse(await readFile('public/data/wifi-hotspots.json', 'utf8'));
test('explorer boundary rejects malformed data and duplicate identities; retains all 3297 rows', () => {
  assert.equal(validateHotspots(raw).length, 3297);
  assert.equal(validateHotspots(raw).filter((x) => !x.isTaipeiCity).length, 12);
  for (const bad of [
    [{ ...raw[0], latitude: undefined }],
    [{ ...raw[0], latitude: 91 }],
    [{ ...raw[0], telephone: 'unexpected' }],
    [raw[0], raw[0]],
    { rows: raw },
  ])
    assert.throws(() => validateHotspots(bad));
});
test('CSV syntax rejects ragged rows, duplicate headers, stray quotes and trailing text', () => {
  for (const bad of [
    'A,B\n1',
    'A,B\n1,2,3',
    'A,A\n1,2',
    'A,B\nx"y,z',
    'A,B\n"x"oops,z',
    'A,B\n"x,z',
  ])
    assert.throws(() => parseCsv(bad));
});
test('CSV quoted strings round-trip (generated Unicode, separators and quotes)', () => {
  fc.assert(
    fc.property(fc.string(), fc.string(), (a, b) => {
      const quote = (s: string) => '"' + s.replaceAll('"', '""') + '"';
      assert.deepEqual(parseCsv('A,B,C\r\n' + quote(a) + ',' + quote(b) + ',keep'), [
        { A: a, B: b, C: 'keep' },
      ]);
    }),
    { seed: 20261217, numRuns: 250 },
  );
});
test('CSV cells neutralize formula prefixes; publication rejects contacts', () => {
  for (const prefix of ['=', '+', '-', '@', ' \t=', '\uFEFF@', '\u0000+'])
    assert.ok(safeCsvCell(prefix + 'x').startsWith('"\''));
  assert.equal(safeCsvCell('x"y'), '"x""y"');
  const projected = publicFacility({
    id: 'x',
    originalRecord: { 電話: 'not public' },
    phone: 'not public',
    name: 'site',
  });
  assert.deepEqual(projected, { id: 'x', name: 'site' });
  assert.throws(() => assertNoRawContacts({ nested: [{ 電話: 'not public' }] }));
});
test('distance is symmetric, finite and nonnegative; coordinate classification matches source bounds', () => {
  const lat = fc.double({ min: -90, max: 90, noNaN: true });
  const lon = fc.double({ min: -180, max: 180, noNaN: true });
  fc.assert(
    fc.property(lat, lon, lat, lon, (a, b, c, d) => {
      const distance = calculateDistanceMeters(a, b, c, d);
      assert.ok(Number.isFinite(distance) && distance >= 0);
      assert.ok(Math.abs(distance - calculateDistanceMeters(c, d, a, b)) < 0.0001);
      assert.equal(calculateDistanceMeters(a, b, a, b), 0);
      const coords = makeCoordinates(b, a);
      assert.equal(
        coords.coordinateStatus,
        b >= 121.4 && b <= 121.72 && a >= 24.88 && a <= 25.25 ? 'valid' : 'outlier',
      );
    }),
    { seed: 20261217, numRuns: 250 },
  );
});
test('geographic scenario invariants on generated setting combinations and input permutations', async () => {
  const root = 'public/data/wifi-policy/geographic-v1.1/';
  const manifest = JSON.parse(await readFile(root + 'manifest.json', 'utf8'));
  validateGeographicManifest(manifest);
  const snapshot = JSON.parse(
    await readFile(root + manifest.artifacts['snapshot.json'].path, 'utf8'),
  );
  validateGeographicSnapshot(snapshot);
  fc.assert(
    fc.property(
      fc.constantFrom(5 as const, 10 as const, 'all' as const),
      fc.constantFrom('verified' as const, 'assumed' as const),
      fc.constantFrom(100 as const, 250 as const, 500 as const),
      fc.constantFrom('strict' as const, 'flagged' as const),
      fc.boolean(),
      (capacity, evidence, radius, geography, reverse) => {
        const cfg = { ...defaultGeographicSettings, capacity, evidence, radius, geography };
        const a = runGeographicScenario(snapshot, snapshot.versionId, cfg);
        const b = runGeographicScenario(
          {
            ...snapshot,
            facilities: reverse ? [...snapshot.facilities].reverse() : snapshot.facilities,
          },
          snapshot.versionId,
          cfg,
        );
        assert.deepEqual(a.selectedIds, b.selectedIds);
        assert.equal(a.selectedIds.length, new Set(a.selectedIds).size);
        assert.ok(a.capacityUsed <= (capacity === 'all' ? a.candidateCount : capacity));
        assert.ok(a.selectedIds.every((id) => !a.excluded.some((e) => e.id === id)));
        assert.equal(a.newlyProximate, a.ownContributions + a.additionalContributions);
        assert.ok(a.baselineProximate + a.newlyProximate <= a.referenceDenominator);
        if (evidence === 'verified') assert.equal(a.candidateCount, 0);
      },
    ),
    { seed: 20261217, numRuns: 100 },
  );
});

test('district geometry requires WGS84 closed polygon rings and unique district identifiers', async () => {
  const root = 'public/data/wifi-policy/geographic-v1.1/';
  const manifest = JSON.parse(await readFile(root + 'manifest.json', 'utf8'));
  const geometry = JSON.parse(
    await readFile(root + manifest.artifacts['boundaries.geojson'].path, 'utf8'),
  );
  assert.equal(validateDistrictGeometry(geometry).features.length, 12);
  const invalid = structuredClone(geometry);
  invalid.features[0].geometry.coordinates[0][0] = [300000, 2700000];
  assert.throws(() => validateDistrictGeometry(invalid));
  const repeated = structuredClone(geometry);
  repeated.features[1].properties.district = repeated.features[0].properties.district;
  assert.throws(() => validateDistrictGeometry(repeated));
});
