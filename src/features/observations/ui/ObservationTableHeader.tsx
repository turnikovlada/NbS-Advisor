import { memo } from 'react';
import type { SortKey, SortState } from '../model/types';
import styles from './Observations.module.css';

const COLUMNS: { label: string; key?: SortKey; align?: 'numeric' | 'centered' }[] = [
  { label: 'ID' },
  { label: 'Recorded', key: 'recordedAt' },
  { label: 'District', key: 'districtName' },
  { label: 'Source', key: 'source' },
  { label: 'Station' },
  { label: 'Value', key: 'value', align: 'numeric' },
  { label: 'Quality' },
  { label: 'Need', key: 'need', align: 'centered' },
  { label: '' },
];

type ObservationTableHeaderProps = {
  sort: SortState;
  onSort: (key: SortKey) => void;
};

export const ObservationTableHeader = memo(function ObservationTableHeader({
  sort,
  onSort,
}: ObservationTableHeaderProps) {
  return (
    <div className={styles.headerRow} role="row">
      {COLUMNS.map((column, index) =>
        column.key ? (
          <span
            key={column.label}
            role="columnheader"
            className={column.align ? styles[column.align] : undefined}
          >
            <button
              type="button"
              className={styles.sortButton}
              onClick={() => onSort(column.key as SortKey)}
            >
              {column.label}
              {sort.key === column.key ? (sort.direction === 'asc' ? ' ▲' : ' ▼') : ''}
            </button>
          </span>
        ) : (
          <span key={column.label || index} role="columnheader">
            {column.label}
          </span>
        ),
      )}
    </div>
  );
});
