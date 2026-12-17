import { isRecord } from './datasetContracts.js';
export type ArtifactDescriptor = { sha256: string; bytes: number };
export type DataManifest = Record<string, ArtifactDescriptor>;
export function validateDescriptor(value: unknown): asserts value is ArtifactDescriptor {
  if (
    !isRecord(value) ||
    typeof value.sha256 !== 'string' ||
    !/^[a-f0-9]{64}$/.test(value.sha256) ||
    typeof value.bytes !== 'number' ||
    !Number.isSafeInteger(value.bytes) ||
    value.bytes <= 0 ||
    value.bytes > 25_000_000
  )
    throw new Error('Invalid artifact descriptor.');
}
export async function checkedJson(
  response: Response,
  descriptor: ArtifactDescriptor,
): Promise<unknown> {
  validateDescriptor(descriptor);
  if (!response.ok) throw new Error('Artifact request failed.');
  const bytes = await response.arrayBuffer();
  if (bytes.byteLength !== descriptor.bytes) throw new Error('Artifact size mismatch.');
  const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))]
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('');
  if (hash !== descriptor.sha256) throw new Error('Artifact hash mismatch.');
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
}
