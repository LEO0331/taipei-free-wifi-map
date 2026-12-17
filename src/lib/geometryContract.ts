import type { FeatureCollection, Polygon, MultiPolygon } from 'geojson';
import { isRecord } from './datasetContracts.js';

type DistrictGeometry = FeatureCollection<Polygon | MultiPolygon, { district: string }>;
const position = (value: unknown): value is [number, number] =>
  Array.isArray(value) &&
  value.length === 2 &&
  value.every((n) => typeof n === 'number' && Number.isFinite(n)) &&
  Math.abs(value[0]) <= 180 &&
  Math.abs(value[1]) <= 90;
function ring(value: unknown): boolean {
  if (!Array.isArray(value) || value.length < 4 || !value.every(position)) return false;
  return value[0][0] === value.at(-1)![0] && value[0][1] === value.at(-1)![1];
}
function polygon(value: unknown): boolean {
  return Array.isArray(value) && value.length > 0 && value.every(ring);
}
/** Browser geometry admission; GIS topology is validated independently during offline generation. */
export function validateDistrictGeometry(value: unknown): DistrictGeometry {
  if (
    !isRecord(value) ||
    value.type !== 'FeatureCollection' ||
    !Array.isArray(value.features) ||
    value.features.length !== 12
  )
    throw new Error('Invalid district feature collection');
  const districts = new Set<string>();
  for (const feature of value.features) {
    if (
      !isRecord(feature) ||
      feature.type !== 'Feature' ||
      !isRecord(feature.properties) ||
      typeof feature.properties.district !== 'string' ||
      !feature.properties.district ||
      districts.has(feature.properties.district) ||
      !isRecord(feature.geometry)
    )
      throw new Error('Invalid district feature');
    districts.add(feature.properties.district);
    const { type, coordinates } = feature.geometry;
    if (
      type === 'Polygon'
        ? !polygon(coordinates)
        : type === 'MultiPolygon'
          ? !Array.isArray(coordinates) || !coordinates.length || !coordinates.every(polygon)
          : true
    ) {
      throw new Error('Invalid district polygon coordinates');
    }
  }
  return value as unknown as DistrictGeometry;
}
