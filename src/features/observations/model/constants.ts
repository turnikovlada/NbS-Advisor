import type { ObservationQuality, ObservationSource } from './types';

export const OBSERVATION_SOURCES: ObservationSource[] = [
  'heat_sensor',
  'flood_gauge',
  'air_station',
  'ndvi_satellite',
  'citizen_report',
];

export const SOURCE_LABELS: Record<ObservationSource, string> = {
  heat_sensor: 'Heat sensor',
  flood_gauge: 'Flood gauge',
  air_station: 'Air station',
  ndvi_satellite: 'Satellite NDVI',
  citizen_report: 'Citizen reports',
};

export const QUALITY_LABELS: Record<ObservationQuality, string> = {
  valid: 'Valid',
  suspect: 'Suspect',
  missing: 'Missing',
};

/** Value range that maps to need 0…1 for each source (same idea as the agents' ranges). */
export const NEED_RANGES: Record<
  ObservationSource,
  { min: number; max: number; invert?: boolean }
> = {
  heat_sensor: { min: 28, max: 38 },
  flood_gauge: { min: 0, max: 1 },
  air_station: { min: 50, max: 200 },
  ndvi_satellite: { min: 0, max: 30, invert: true }, // less green cover = more need
  citizen_report: { min: 0, max: 10 },
};

export const CRITICAL_NEED = 70;
export const ROW_HEIGHT = 40;
