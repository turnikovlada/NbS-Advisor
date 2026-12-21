import { useCallback, useDeferredValue, useMemo, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { ErrorMessage, PerfProfiler, Spinner } from '@/shared/ui';
import { useObservations } from '../hooks/useObservations';
import { filterRows, sortRows, summarize } from '../model/observationUtils';
import { togglePin } from '../model/observationsSlice';
import {
  selectObservationRows,
  selectObservationsLoadedAt,
  selectPinnedIdSet,
} from '../model/selectors';
import type { ObservationFilters, SortKey, SortState } from '../model/types';
import { LastUpdated } from '../ui/LastUpdated';
import { ObservationSummary } from '../ui/ObservationSummary';
import { ObservationTable } from '../ui/ObservationTable';
import { ObservationTableHeader } from '../ui/ObservationTableHeader';
import { ObservationToolbar } from '../ui/ObservationToolbar';
import styles from '../ui/Observations.module.css';

// OPTIMIZED VERSION (Assignment 2, Task 2). Baseline: git tag v1-initial.

export function ObservationExplorerContainer() {
  const dispatch = useAppDispatch();
  const { items, districts, status, error, reload } = useObservations();
  const rows = useAppSelector(selectObservationRows); // built once per load (createSelector)
  const pinnedIds = useAppSelector(selectPinnedIdSet);
  const loadedAt = useAppSelector(selectObservationsLoadedAt);
  const [filters, setFilters] = useState<ObservationFilters>({
    query: '',
    source: 'all',
    districtId: 'all',
  });
  const [sort, setSort] = useState<SortState>({ key: 'recordedAt', direction: 'desc' });
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // The input updates at once; the table follows a moment later as a low-priority render,
  // so typing never waits for filtering 5,000 records
  const query = useDeferredValue(filters.query);

  // useMemo: filter + sort run only when the rows, a filter or the sort change
  const visibleRows = useMemo(
    () =>
      sortRows(
        filterRows(rows, { query, source: filters.source, districtId: filters.districtId }),
        sort,
      ),
    [rows, query, filters.source, filters.districtId, sort],
  );
  const summary = useMemo(() => summarize(visibleRows), [visibleRows]);

  // useCallback: stable references, so memoised children (rows, toolbar, header) can skip
  const handleSelect = useCallback((id: number) => setSelectedId(id), []);
  const handleTogglePin = useCallback((id: number) => dispatch(togglePin(id)), [dispatch]);
  const handleFiltersChange = useCallback(
    (patch: Partial<ObservationFilters>) => setFilters((current) => ({ ...current, ...patch })),
    [],
  );
  const handleSort = useCallback(
    (key: SortKey) =>
      setSort((current) => ({
        key,
        direction: current.key === key && current.direction === 'desc' ? 'asc' : 'desc',
      })),
    [],
  );
  const header = useMemo(
    () => <ObservationTableHeader sort={sort} onSort={handleSort} />,
    [sort, handleSort],
  );

  if (status === 'idle' || status === 'loading') return <Spinner label="Loading observations…" />;
  if (status === 'failed') {
    return <ErrorMessage message={error ?? 'Could not load observations'} onRetry={reload} />;
  }

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <ObservationToolbar
          filters={filters}
          districts={districts}
          onChange={handleFiltersChange}
        />
        <div className={styles.meta}>
          Showing {visibleRows.length} of {items.length} · {pinnedIds.size} pinned
          <br />
          <LastUpdated loadedAt={loadedAt} />
        </div>
      </div>
      <ObservationSummary summary={summary} />
      <PerfProfiler id="ObservationTable">
        <ObservationTable
          header={header}
          rows={visibleRows}
          selectedId={selectedId}
          pinnedIds={pinnedIds}
          onSelect={handleSelect}
          onTogglePin={handleTogglePin}
        />
      </PerfProfiler>
    </div>
  );
}
