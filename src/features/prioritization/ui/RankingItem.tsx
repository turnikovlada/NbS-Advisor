import { NBS_TYPE_LABELS, STATUS_LABELS } from '@/features/interventions';
import { AGENT_LABELS } from '../model/constants';
import type { RankedIntervention } from '../model/types';
import styles from './Prioritization.module.css';

type RankingItemProps = {
  rank: number;
  item: RankedIntervention;
};

export function RankingItem({ rank, item }: RankingItemProps) {
  const { intervention, districtName, score, verdicts } = item;

  return (
    <li className={styles.item}>
      <span className={styles.rank}>{rank}</span>
      <div className={styles.body}>
        <p className={styles.title}>{intervention.title}</p>
        <p className={styles.meta}>
          <span>{NBS_TYPE_LABELS[intervention.type]}</span>
          <span>{districtName}</span>
          <span>{intervention.cost} mln ₸</span>
          <span>{STATUS_LABELS[intervention.status]}</span>
        </p>
        <details className={styles.details}>
          <summary className={styles.summary}>Why this score</summary>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Agent</th>
                <th scope="col">Score</th>
                <th scope="col">Weight</th>
                <th scope="col">Reason</th>
              </tr>
            </thead>
            <tbody>
              {verdicts.map((verdict) => (
                <tr key={verdict.agent}>
                  <th scope="row">{AGENT_LABELS[verdict.agent]}</th>
                  <td>{verdict.score}</td>
                  <td>{Math.round(verdict.weight * 100)}%</td>
                  <td>{verdict.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </div>
      <p className={styles.score} aria-label={`Score ${score} of 100`}>
        {score}
      </p>
    </li>
  );
}
