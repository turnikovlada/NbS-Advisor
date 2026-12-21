import type { District } from '@/features/interventions';
import { CRITICAL_NEED, NEED_RANGES, OBSERVATION_SOURCES, SOURCE_LABELS } from './constants';
import type {
  Observation,
  ObservationFilters,
  ObservationRowData,
  SortState,
  SourceSummary,
} from './types';

/** Need 0–100 for one reading. Pure: the same reading always gives the same score. */
export function computeNeed(observation: Observation): number {
  if (observation.quality === 'missing') return 0;
  const range = NEED_RANGES[observation.source];
  const share = (observation.value - range.min) / (range.max - range.min);
  const clamped = Math.min(1, Math.max(0, share));
  return Math.round((range.invert ? 1 - clamped : clamped) * 100);
}

export function needLevel(need: number): 'high' | 'medium' | 'low' {
  if (need >= 70) return 'high';
  if (need >= 40) return 'medium';
  return 'low';
}

// One formatter for all rows: creating Intl objects (what toLocaleString does) is expensive
const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatRecordedAt(iso: string): string {
  return dateFormatter.format(new Date(iso));
}

/**
 * Raw records → table rows. Runs ONCE per data load (memoised selector), not per render:
 * district lookup through a Map (O(1) instead of Array.find), need, timestamp and the
 * search text are computed here, so filtering and sorting only compare ready values.
 */
export function buildRows(items: Observation[], districts: District[]): ObservationRowData[] {
  const districtNames = new Map(districts.map((district) => [district.id, district.name]));
  return items.map((observation) => {
    const districtName = districtNames.get(observation.districtId) ?? '—';
    return {
      ...observation,
      districtName,
      need: computeNeed(observation),
      timestamp: Date.parse(observation.recordedAt),
      searchText: [
        observation.stationCode,
        districtName,
        SOURCE_LABELS[observation.source],
        formatRecordedAt(observation.recordedAt),
      ]
        .join(' ')
        .toLowerCase(),
    };
  });
}

export function filterRows(rows: ObservationRowData[], filters: ObservationFilters) {
  const query = filters.query.trim().toLowerCase();
  return rows.filter(
    (row) =>
      (filters.source === 'all' || row.source === filters.source) &&
      (filters.districtId === 'all' || row.districtId === filters.districtId) &&
      (query === '' || row.searchText.includes(query)),
  );
}

export function sortRows(rows: ObservationRowData[], sort: SortState): ObservationRowData[] {
  const key = sort.key === 'recordedAt' ? 'timestamp' : sort.key;
  const sign = sort.direction === 'asc' ? 1 : -1;
  // copy: never sort the memoised array in place
  return [...rows].sort((a, b) => {
    const left = a[key];
    const right = b[key];
    if (left === right) return a.id - b.id;
    return (left < right ? -1 : 1) * sign;
  });
}

/** All five summary tiles in ONE pass over the rows. */
export function summarize(rows: ObservationRowData[]): SourceSummary[] {
  const totals = new Map(
    OBSERVATION_SOURCES.map((source) => [source, { count: 0, need: 0, critical: 0 }]),
  );
  for (const row of rows) {
    const total = totals.get(row.source)!;
    total.count += 1;
    total.need += row.need;
    if (row.need >= CRITICAL_NEED) total.critical += 1;
  }
  return OBSERVATION_SOURCES.map((source) => {
    const total = totals.get(source)!;
    return {
      source,
      count: total.count,
      averageNeed: total.count === 0 ? 0 : Math.round(total.need / total.count),
      critical: total.critical,
    };
  });
}
