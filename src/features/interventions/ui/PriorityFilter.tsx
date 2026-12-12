import { PRIORITY_LABELS, INTERVENTION_PRIORITIES } from '../model/constants';
import type { InterventionPriority } from '../model/types';
import styles from './Board.module.css';

type PriorityFilterProps = {
  value: InterventionPriority | 'all';
  onChange: (value: InterventionPriority | 'all') => void;
};

export function PriorityFilter({ value, onChange }: PriorityFilterProps) {
  return (
    <label className={styles.filter}>
      Priority
      <select
        className={styles.control}
        value={value}
        onChange={(event) => onChange(event.target.value as InterventionPriority | 'all')}
      >
        <option value="all">All</option>
        {INTERVENTION_PRIORITIES.map((priority) => (
          <option key={priority} value={priority}>
            {PRIORITY_LABELS[priority]}
          </option>
        ))}
      </select>
    </label>
  );
}
