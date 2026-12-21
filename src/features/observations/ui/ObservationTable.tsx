import type { ReactNode } from 'react';
import styles from './Observations.module.css';

type ObservationTableProps = {
  header: ReactNode;
  isEmpty: boolean;
  children: ReactNode; // the rows
};

/** Table frame: header + scrollable body. Initial version renders every row it is given. */
export function ObservationTable({ header, isEmpty, children }: ObservationTableProps) {
  return (
    <div className={styles.table} role="table" aria-label="Urban observations">
      {header}
      <div className={styles.body} role="rowgroup" data-testid="observation-body">
        {isEmpty ? <div className={styles.empty}>No records match the filters</div> : children}
      </div>
    </div>
  );
}
