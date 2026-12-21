import { countRender } from '@/shared/lib/perf';
import { QUALITY_LABELS, SOURCE_LABELS } from '../model/constants';
import { formatRecordedAt, needLevel } from '../model/observationUtils';
import type { ObservationRowData } from '../model/types';
import styles from './Observations.module.css';

type ObservationRowProps = {
  row: ObservationRowData;
  isSelected: boolean;
  isPinned: boolean;
  onSelect: () => void;
  onTogglePin: () => void;
};

export function ObservationRow({
  row,
  isSelected,
  isPinned,
  onSelect,
  onTogglePin,
}: ObservationRowProps) {
  countRender('ObservationRow');
  return (
    <div
      className={isSelected ? `${styles.row} ${styles.selected}` : styles.row}
      role="row"
      aria-selected={isSelected}
      onClick={onSelect}
    >
      <span className={styles.cell}>#{row.id}</span>
      <span className={styles.cell}>{formatRecordedAt(row.recordedAt)}</span>
      <span className={styles.cell}>{row.districtName}</span>
      <span className={styles.cell}>{SOURCE_LABELS[row.source]}</span>
      <span className={styles.cell}>{row.stationCode}</span>
      <span className={`${styles.cell} ${styles.numeric}`}>
        {row.value} {row.unit}
      </span>
      <span className={styles.cell}>{QUALITY_LABELS[row.quality]}</span>
      <span className={`${styles.need} ${styles[needLevel(row.need)]}`}>{row.need}</span>
      <button
        type="button"
        className={isPinned ? `${styles.pinButton} ${styles.pinned}` : styles.pinButton}
        aria-pressed={isPinned}
        onClick={(event) => {
          event.stopPropagation();
          onTogglePin();
        }}
      >
        {isPinned ? 'Pinned' : 'Pin'}
      </button>
    </div>
  );
}
