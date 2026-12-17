import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { validateDistrictGeometry } from '../src/lib/geometryContract.js';
import { validateHotspots } from '../src/lib/datasetContracts.js';
import { validateWifiPolicySnapshot } from '../src/lib/wifiPolicy.js';
import {
  validateGeographicManifest,
  validateGeographicSnapshot,
} from '../src/lib/wifiGeographicPolicy.js';
import { assertNoRawContacts, publicFacility, pickFields } from '../src/lib/publication.js';
import type { DataManifest } from '../src/lib/artifacts.js';
const source = 'public',
  target = '.release-public';
const digest = (body: Uint8Array) => createHash('sha256').update(body).digest('hex');
const read = (file: string) => readFile(path.join(source, file));
const json = async (file: string) => JSON.parse((await read(file)).toString('utf8'));
const manifest: DataManifest = {};
async function save(file: string, bytes: Uint8Array) {
  const output = path.join(target, file);
  await mkdir(path.dirname(output), { recursive: true });
  await writeFile(output, bytes);
  if (file.startsWith('data/')) manifest[file] = { bytes: bytes.length, sha256: digest(bytes) };
}
const encode = (v: unknown) => Buffer.from(JSON.stringify(v));
await rm(target, { recursive: true, force: true });
for (const file of ['icons/icon.svg', 'manifest.webmanifest']) await save(file, await read(file));
for (const file of [
  'data/wifi-hotspots.json',
  'data/wifi-summary.json',
  'data/conversion-report.json',
]) {
  const data = await json(file);
  if (file.endsWith('wifi-hotspots.json')) validateHotspots(data);
  assertNoRawContacts(data);
  await save(file, await read(file));
}
const base = 'data/wifi-policy/';
const policy = await json(base + 'snapshot.json');
validateWifiPolicySnapshot(policy);
assertNoRawContacts(policy);
const candidateFields = [
  'id',
  'siteId',
  'hotspotId',
  'name',
  'district',
  'category',
  'nameEn',
  'districtEn',
  'categoryEn',
  'latitude',
  'longitude',
  'tier',
  'issues',
  'identityVerified',
  'stale',
  'sourceEdition',
  'scope',
];
const sourceFields = [
  'id',
  'datasetId',
  'resourceId',
  'catalogueUrl',
  'url',
  'publishedAt',
  'retrievedAt',
  'status',
  'retrievalDate',
  'retrievalPrecision',
  'publisher',
  'license',
  'eligibility',
  'exclusionReasons',
  'file',
  'sha256',
  'bytes',
  'notes',
];
for (const c of policy.candidates)
  if (Object.keys(c).some((k) => !candidateFields.includes(k)))
    throw new Error('Unreviewed policy candidate field');
for (const s of policy.sourceEditions)
  if (Object.keys(s).some((k) => !sourceFields.includes(k)))
    throw new Error('Unreviewed policy source field');
await save(base + 'snapshot.json', await read(base + 'snapshot.json'));
// Historical baseline is public analytical evidence, validated and immutable.
const root = base + 'geographic-v1.1/';
const geo = await json(root + 'manifest.json');
validateGeographicManifest(geo);
const published = {
  ...geo,
  publicationSchema: 'public-facility-fields-v1',
  artifacts: { ...geo.artifacts },
};
for (const [name, descriptor] of Object.entries(geo.artifacts)) {
  const bytes = await read(root + descriptor.path);
  if (bytes.length !== descriptor.bytes || digest(bytes) !== descriptor.sha256)
    throw new Error('Retained geographic artifact mismatch: ' + name);
  const value = JSON.parse(bytes.toString('utf8'));
  if (name === 'snapshot.json') {
    validateGeographicSnapshot(value);
    value.facilities = value.facilities.map((f) => publicFacility(f) as typeof f);
    const baseline = await read(base + value.baselineSnapshot.id + '.json');
    if (digest(baseline) !== value.baselineSnapshot.sha256) throw new Error('Baseline mismatch');
    const baselineData = JSON.parse(baseline.toString());
    validateWifiPolicySnapshot(baselineData);
    assertNoRawContacts(baselineData);
    await save(base + value.baselineSnapshot.id + '.json', baseline);
  } else if (name === 'coordinate-audit.json')
    value.facilities = value.facilities.map(publicFacility);
  else if (name === 'excluded.json') {
    const out = value.map(publicFacility);
    value.splice(0, value.length, ...out);
  } else if (name === 'boundaries.geojson') {
    validateDistrictGeometry(value);
    for (const feature of value.features)
      feature.properties = pickFields(feature.properties, ['district']);
  }
  assertNoRawContacts(value);
  const body = [
    'snapshot.json',
    'coordinate-audit.json',
    'excluded.json',
    'boundaries.geojson',
  ].includes(name)
    ? encode(value)
    : bytes;
  await save(root + descriptor.path, body);
  published.artifacts[name] = {
    ...descriptor,
    sha256: digest(body),
    bytes: body.length,
    retainedSha256: descriptor.sha256,
    retainedBytes: descriptor.bytes,
  };
}
await save(root + 'manifest.json', encode(published));
const scenario = await json(root + 'scenarios-manifest.json');
if (!/^scenarios-[a-f0-9]{24}\.json$/.test(scenario.path) || scenario.versionId !== geo.versionId)
  throw new Error('Invalid scenario manifest');
const scenarioBytes = await read(root + scenario.path);
if (scenarioBytes.length !== scenario.bytes || digest(scenarioBytes) !== scenario.sha256)
  throw new Error('Scenario artifact mismatch');
assertNoRawContacts(JSON.parse(scenarioBytes.toString()));
await save(root + scenario.path, scenarioBytes);
await save(root + 'scenarios-manifest.json', await read(root + 'scenarios-manifest.json'));
await writeFile(path.join(target, 'data-manifest.json'), JSON.stringify(manifest, null, 2));
console.log(
  'Prepared allowlisted public projection; retained artifact hashes and research edition preserved in published manifest.',
);
