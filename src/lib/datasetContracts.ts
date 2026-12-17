import type { WifiHotspot, WifiHotspotCategory } from '../types.js';
import { makeCoordinates } from './wifi.js';

const required = [
  'id',
  'siteId',
  'hotspotTypeZh',
  'nameZh',
  'areaZh',
  'addressZh',
  'source',
] as const;
const optional = [
  'agencyCode',
  'ministryZh',
  'agencyZh',
  'vendorId',
  'hotspotId',
  'zipCode',
  'cityZh',
  'ministryEn',
  'agencyEn',
  'hotspotTypeEn',
  'nameEn',
  'cityEn',
  'areaEn',
  'addressEn',
] as const;
const categories = new Set<WifiHotspotCategory>([
  'bus_station',
  'government_office',
  'hospital',
  'market_shopping',
  'library',
  'community_center',
  'arts_culture',
  'public_service',
  'sports_venue',
  'park',
  'public_transport',
  'tourist_attraction',
  'visitor_center',
  'other',
]);
const keys = new Set<string>([
  ...required,
  ...optional,
  'hotspotCategory',
  'latitude',
  'longitude',
  'coordinateStatus',
  'isTaipeiCity',
]);
export function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
export function validateHotspots(value: unknown): WifiHotspot[] {
  if (!Array.isArray(value)) throw new Error('Invalid hotspot dataset.');
  const ids = new Set<string>();
  return value.map((row) => {
    if (
      !isRecord(row) ||
      Object.keys(row).some((k) => !keys.has(k)) ||
      required.some((k) => typeof row[k] !== 'string') ||
      optional.some((k) => row[k] !== undefined && typeof row[k] !== 'string') ||
      !categories.has(row.hotspotCategory as WifiHotspotCategory) ||
      typeof row.isTaipeiCity !== 'boolean' ||
      typeof row.id !== 'string' ||
      !row.id ||
      ids.has(row.id) ||
      ['latitude', 'longitude'].some(
        (k) => row[k] !== undefined && (typeof row[k] !== 'number' || !Number.isFinite(row[k])),
      )
    )
      throw new Error('Invalid hotspot record.');
    const coords = makeCoordinates(
      row.longitude as number | undefined,
      row.latitude as number | undefined,
    );
    if (coords.coordinateStatus !== row.coordinateStatus)
      throw new Error('Inconsistent hotspot coordinates.');
    if (row.isTaipeiCity && row.cityZh && !['臺北市', '台北市'].includes(row.cityZh as string))
      throw new Error('Inconsistent source scope.');
    ids.add(row.id);
    // Only after validation; no untrusted consumers receive this assertion.
    return { ...row, ...coords } as WifiHotspot;
  });
}
