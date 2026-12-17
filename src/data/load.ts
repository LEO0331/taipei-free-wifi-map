import { checkedJson, type DataManifest } from '../lib/artifacts';
declare const __DATA_MANIFEST__: DataManifest | null;
/** Build embeds reviewed distribution hashes; dev uses schema checks on retained files. */
export async function fetchDataset(path: string, signal?: AbortSignal): Promise<unknown> {
  if (!/^data\/[a-zA-Z0-9/_\-.]+$/.test(path) || path.split('/').includes('..'))
    throw new Error('Invalid dataset path.');
  const descriptor = __DATA_MANIFEST__?.[path];
  if (__DATA_MANIFEST__ && !descriptor) throw new Error('Dataset is not admitted in this release.');
  const response = await fetch(import.meta.env.BASE_URL + path, { signal, cache: 'no-cache' });
  if (!response.ok) throw new Error('Dataset request failed.');
  return descriptor ? checkedJson(response, descriptor) : response.json();
}
