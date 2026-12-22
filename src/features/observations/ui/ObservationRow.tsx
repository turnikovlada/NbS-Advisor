import { memo, type CSSProperties } from 'react';
import { countRender } from '@/shared/lib/perf';
import { QUALITY_LABELS, SOURCE_LABELS } from '../model/constants';
import { formatRecordedAt, needLevel } from '../model/observationUtils';
import type { ObservationRowData } from '../model/types';
import styles from './Observations.module.css';

type ObservationRowProps = {
  row: ObservationRowData;
  isSelected: boolean;
  isPinned: boolean;
  // Callbacks take the id, so the parent can pass ONE stable function (useCallback)
  // to every row instead of a new arrow function per row per render
  onSelect: (id: number) => void;
  onTogglePin: (id: number) => void;
  style?: CSSProperties; // absolute position from the virtual list
};

/** react-window passes a NEW style object on every render, with the same values. */
function sameStyle(a?: CSSProperties, b?: CSSProperties): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  const keys = Object.keys(a) as (keyof CSSProperties)[];
  return keys.length === Object.keys(b).length && keys.every((key) => a[key] === b[key]);
}

function arePropsEqual(prev: ObservationRowProps, next: ObservationRowProps): boolean {
  return (
    prev.row === next.row &&
    prev.isSelected === next.isSelected &&
    prev.isPinned === next.isPinned &&
    prev.onSelect === next.onSelect &&
    prev.onTogglePin === next.onTogglePin &&
    sameStyle(prev.style, next.style)
  );
}

/**
 * React.memo: re-renders only when its own props change. Selecting one row re-renders
 * two rows (old and new selection), not all of them.
 */
export const ObservationRow = memo(function ObservationRow({
  row,
  isSelected,
  isPinned,
  onSelect,
  onTogglePin,
  style,
}: ObservationRowProps) {
  countRender('ObservationRow');
  return (
    <div
      className={isSelected ? `${styles.row} ${styles.selected}` : styles.row}
      style={style}
      role="row"
      aria-selected={isSelected}
      onClick={() => onSelect(row.id)}
    >
      <span role="cell" className={styles.cell}>
        #{row.id}
      </span>
      <span role="cell" className={styles.cell}>
        {formatRecordedAt(row.recordedAt)}
      </span>
      <span role="cell" className={styles.cell}>
        {row.districtName}
      </span>
      <span role="cell" className={styles.cell}>
        {SOURCE_LABELS[row.source]}
      </span>
      <span role="cell" className={styles.cell}>
        {row.stationCode}
      </span>
      <span role="cell" className={`${styles.cell} ${styles.numeric}`}>
        {row.value} {row.unit}
      </span>
      <span role="cell" className={styles.cell}>
        {QUALITY_LABELS[row.quality]}
      </span>
      <span role="cell" className={`${styles.need} ${styles[needLevel(row.need)]}`}>
        {row.need}
      </span>
      <span role="cell">
        <button
          type="button"
          className={isPinned ? `${styles.pinButton} ${styles.pinned}` : styles.pinButton}
          aria-pressed={isPinned}
          onClick={(event) => {
            event.stopPropagation();
            onTogglePin(row.id);
          }}
        >
          {isPinned ? 'Pinned' : 'Pin'}
        </button>
      </span>
    </div>
  );
}, arePropsEqual);
