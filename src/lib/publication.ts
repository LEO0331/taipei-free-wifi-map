import { isRecord } from './datasetContracts.js';
/** Public facility fields only. Raw source rows are retained in the repository, never projected in releases/exports. */
export const facilityFields = [
  'address',
  'alternativeHypotheses',
  'assumedCRS',
  'confidence',
  'declaredCRS',
  'eligible',
  'id',
  'identityQualification',
  'independentPositionEvidence',
  'issues',
  'latitude',
  'longitude',
  'name',
  'nearestHotspotMeters',
  'neighbors',
  'originalCoordinates',
  'publisherRowId',
  'source',
  'sourceDistrict',
  'sourceDistrictBasis',
  'sourceEdition',
  'sourceFile',
  'sourceHash',
  'sourceRow',
  'sourceUrl',
  'spatial',
  'tier',
] as const;
export function pickFields<T extends object>(value: T, fields: readonly string[]): Partial<T> {
  return Object.fromEntries(
    Object.entries(value).filter(([k]) => fields.includes(k)),
  ) as Partial<T>;
}
export function publicFacility<T extends object>(value: T): Partial<T> {
  return pickFields(value, facilityFields);
}
export function assertNoRawContacts(value: unknown): void {
  if (Array.isArray(value)) {
    for (const item of value) assertNoRawContacts(item);
  } else if (isRecord(value))
    for (const [key, child] of Object.entries(value)) {
      if (
        /^(originalRecord|sourceAttributes|phone|telephone|fax|email|mobile|contact|電話|傳真|手機|電子郵件|聯絡人)$/iu.test(
          key,
        )
      )
        throw new Error('Non-public field: ' + key);
      assertNoRawContacts(child);
    }
}
