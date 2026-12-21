import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { ErrorMessage, PerfProfiler, Spinner } from '@/shared/ui';
import { useObservations } from '../hooks/useObservations';
import { OBSERVATION_SOURCES, SOURCE_LABELS, CRITICAL_NEED } from '../model/constants';
import { computeNeed, formatRecordedAt } from '../model/observationUtils';
import { togglePin } from '../model/observationsSlice';
import { selectObservationsLoadedAt, selectPinnedIds } from '../model/selectors';
import type {
  ObservationFilters,
  ObservationRowData,
  SortKey,
  SortState,
  SourceSummary,
} from '../model/types';
import { ObservationRow } from '../ui/ObservationRow';
import { ObservationSummary } from '../ui/ObservationSummary';
import { ObservationTable } from '../ui/ObservationTable';
import { ObservationTableHeader } from '../ui/ObservationTableHeader';
import { ObservationToolbar } from '../ui/ObservationToolbar';
import styles from '../ui/Observations.module.css';

// INITIAL (unoptimized) VERSION — the baseline measured in Task 1 of Assignment 2.
// Known problems, on purpose: see docs/performance-report.md, "Bottlenecks".

function compareRows(sort: SortState) {
  return (a: ObservationRowData, b: ObservationRowData) => {
    let result: number;
    if (sort.key === 'recordedAt') {
      result = new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime();
    } else if (sort.key === 'value' || sort.key === 'need') {
      result = a[sort.key] - b[sort.key];
    } else {
      result = String(a[sort.key]).localeCompare(String(b[sort.key]));
    }
    return sort.direction === 'asc' ? result : -result;
  };
}

export function ObservationExplorerContainer() {
  const dispatch = useAppDispatch();
  const { items, districts, status, error, reload } = useObservations();
  const pinnedIds = useAppSelector(selectPinnedIds);
  const loadedAt = useAppSelector(selectObservationsLoadedAt);
  const [filters, setFilters] = useState<ObservationFilters>({
    query: '',
    source: 'all',
    districtId: 'all',
  });
  const [sort, setSort] = useState<SortState>({ key: 'recordedAt', direction: 'desc' });
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  // "Updated N s ago" label: ticks every second
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (status === 'idle' || status === 'loading') return <Spinner label="Loading observations…" />;
  if (status === 'failed') {
    return <ErrorMessage message={error ?? 'Could not load observations'} onRetry={reload} />;
  }

  // Everything below runs again on every render (each keystroke, each second of the clock)
  const rows: ObservationRowData[] = items.map((observation) => ({
    ...observation,
    districtName: districts.find((district) => district.id === observation.districtId)?.name ?? '—',
    need: computeNeed(observation),
  }));

  const query = filters.query.trim().toLowerCase();
  const visibleRows = rows.filter(
    (row) =>
      (filters.source === 'all' || row.source === filters.source) &&
      (filters.districtId === 'all' || row.districtId === filters.districtId) &&
      (query === '' ||
        [
          row.stationCode,
          row.districtName,
          SOURCE_LABELS[row.source],
          formatRecordedAt(row.recordedAt),
        ]
          .join(' ')
          .toLowerCase()
          .includes(query)),
  );
  visibleRows.sort(compareRows(sort));

  const summary: SourceSummary[] = OBSERVATION_SOURCES.map((source) => {
    const ofSource = visibleRows.filter((row) => row.source === source);
    const totalNeed = ofSource.reduce((sum, row) => sum + row.need, 0);
    return {
      source,
      count: ofSource.length,
      averageNeed: ofSource.length === 0 ? 0 : Math.round(totalNeed / ofSource.length),
      critical: ofSource.filter((row) => row.need >= CRITICAL_NEED).length,
    };
  });

  const secondsAgo = loadedAt ? Math.max(0, Math.round((now - Date.parse(loadedAt)) / 1000)) : 0;

  const handleSort = (key: SortKey) =>
    setSort((current) => ({
      key,
      direction: current.key === key && current.direction === 'desc' ? 'asc' : 'desc',
    }));

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <ObservationToolbar
          filters={filters}
          districts={districts}
          onChange={(patch) => setFilters({ ...filters, ...patch })}
        />
        <div className={styles.meta}>
          Showing {visibleRows.length} of {items.length} · {pinnedIds.length} pinned
          <br />
          Updated {secondsAgo} s ago
        </div>
      </div>
      <ObservationSummary summary={summary} />
      <PerfProfiler id="ObservationTable">
        <ObservationTable
          header={<ObservationTableHeader sort={sort} onSort={handleSort} />}
          isEmpty={visibleRows.length === 0}
        >
          {visibleRows.map((row) => (
            <ObservationRow
              key={row.id}
              row={row}
              isSelected={row.id === selectedId}
              isPinned={pinnedIds.includes(row.id)}
              onSelect={() => setSelectedId(row.id)}
              onTogglePin={() => dispatch(togglePin(row.id))}
            />
          ))}
        </ObservationTable>
      </PerfProfiler>
    </div>
  );
}
