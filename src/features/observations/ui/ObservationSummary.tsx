import { memo } from 'react';
import { SOURCE_LABELS } from '../model/constants';
import type { SourceSummary } from '../model/types';
import styles from './Observations.module.css';

type ObservationSummaryProps = {
  summary: SourceSummary[];
};

/** One tile per data source: how many records are shown, their average need, critical ones. */
export const ObservationSummary = memo(function ObservationSummary({
  summary,
}: ObservationSummaryProps) {
  return (
    <div className={styles.summary}>
      {summary.map((item) => (
        <div key={item.source} className={styles.tile}>
          <div className={styles.tileLabel}>{SOURCE_LABELS[item.source]}</div>
          <div className={styles.tileValue}>{item.count}</div>
          <div className={styles.tileHint}>
            avg need {item.averageNeed} · {item.critical} critical
          </div>
        </div>
      ))}
    </div>
  );
});
