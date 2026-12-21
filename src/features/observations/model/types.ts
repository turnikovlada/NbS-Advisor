/** Where a record comes from: one of the five urban data modalities. */
export type ObservationSource =
  'heat_sensor' | 'flood_gauge' | 'air_station' | 'ndvi_satellite' | 'citizen_report';

export type ObservationQuality = 'valid' | 'suspect' | 'missing';

/** One raw record from the mock API (`/observations`, 5,000 items). */
export type Observation = {
  id: number;
  districtId: number;
  source: ObservationSource;
  stationCode: string;
  value: number;
  unit: string;
  quality: ObservationQuality;
  recordedAt: string; // ISO date-time
};

/** A record prepared for the table: raw fields plus derived ones. */
export type ObservationRowData = Observation & {
  districtName: string;
  need: number; // 0–100, how serious the problem this reading shows is
  timestamp: number; // recordedAt parsed once, for sorting
  searchText: string; // lower-case text the search box matches, built once
};

export type SortKey = 'recordedAt' | 'districtName' | 'source' | 'value' | 'need';
export type SortDirection = 'asc' | 'desc';
export type SortState = { key: SortKey; direction: SortDirection };

export type ObservationFilters = {
  query: string;
  source: ObservationSource | 'all';
  districtId: number | 'all';
};

export type SourceSummary = {
  source: ObservationSource;
  count: number;
  averageNeed: number;
  critical: number; // records with need >= 70
};
