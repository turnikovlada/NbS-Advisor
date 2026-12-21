import type { ReactNode } from 'react';
import { List, type RowComponentProps } from 'react-window';
import { ROW_HEIGHT } from '../model/constants';
import type { ObservationRowData } from '../model/types';
import { ObservationRow } from './ObservationRow';
import styles from './Observations.module.css';

const BODY_HEIGHT = 560;

type VirtualRowProps = {
  rows: ObservationRowData[];
  selectedId: number | null;
  pinnedIds: Set<number>;
  onSelect: (id: number) => void;
  onTogglePin: (id: number) => void;
};

/** Adapter between react-window and the memoised row. */
function VirtualRow({
  index,
  style,
  rows,
  selectedId,
  pinnedIds,
  onSelect,
  onTogglePin,
}: RowComponentProps<VirtualRowProps>) {
  const row = rows[index];
  return (
    <ObservationRow
      row={row}
      style={style}
      isSelected={row.id === selectedId}
      isPinned={pinnedIds.has(row.id)}
      onSelect={onSelect}
      onTogglePin={onTogglePin}
    />
  );
}

type ObservationTableProps = VirtualRowProps & {
  header: ReactNode;
};

/**
 * Virtualised body (react-window): only the ~14 visible rows plus a few above and below
 * (overscan) are in the DOM, whatever the number of records.
 */
export function ObservationTable({ header, ...rowProps }: ObservationTableProps) {
  return (
    <div className={styles.table} role="table" aria-label="Urban observations">
      {header}
      {rowProps.rows.length === 0 ? (
        <div className={styles.empty} data-testid="observation-body">
          No records match the filters
        </div>
      ) : (
        <List
          role="rowgroup"
          data-testid="observation-body"
          style={{ height: BODY_HEIGHT }}
          rowComponent={VirtualRow}
          rowCount={rowProps.rows.length}
          rowHeight={ROW_HEIGHT}
          rowProps={rowProps}
          overscanCount={5}
        />
      )}
    </div>
  );
}
