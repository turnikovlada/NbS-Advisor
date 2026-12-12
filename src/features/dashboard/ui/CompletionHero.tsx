import styles from './Dashboard.module.css';

type CompletionHeroProps = {
  percent: number;
  approved: number;
  total: number;
};

/** The one headline number of the dashboard. */
export function CompletionHero({ percent, approved, total }: CompletionHeroProps) {
  return (
    <div className={styles.hero}>
      <p className={styles.heroLabel}>Interventions approved</p>
      <p className={styles.heroValue}>{percent}%</p>
      <p className={styles.heroNote}>
        {approved} of {total} approved
      </p>
    </div>
  );
}
