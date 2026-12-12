import type { RankedIntervention } from '../model/types';
import { RankingItem } from './RankingItem';
import styles from './Prioritization.module.css';

type RankingListProps = {
  items: RankedIntervention[];
  weightsText: string;
};

/** Interventions ordered by the coordinator's total score, highest first. */
export function RankingList({ items, weightsText }: RankingListProps) {
  if (items.length === 0) {
    return (
      <p className={styles.empty}>
        No interventions to rank. Propose one on the Interventions page.
      </p>
    );
  }

  return (
    <div className="stack">
      <p className={styles.weights}>{weightsText}</p>
      <ol className={styles.list}>
        {items.map((item, index) => (
          <RankingItem key={item.intervention.id} rank={index + 1} item={item} />
        ))}
      </ol>
    </div>
  );
}
