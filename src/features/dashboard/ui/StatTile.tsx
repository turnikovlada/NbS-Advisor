import styles from './Dashboard.module.css';

type StatTileProps = {
  label: string;
  value: number;
  isAlert?: boolean; // shows a red marker + keeps the label as the meaning, never color alone
};

export function StatTile({ label, value, isAlert = false }: StatTileProps) {
  return (
    <div className={styles.tile}>
      <p className={styles.tileLabel}>
        {isAlert && <span className={styles.alertDot} aria-hidden="true" />}
        {label}
      </p>
      <p className={styles.tileValue}>{value}</p>
    </div>
  );
}
