import type { DragEvent, MouseEvent } from 'react';
import {
  INTERVENTION_STATUSES,
  NBS_TYPE_LABELS,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from '../model/constants';
import { isInterventionOverdue } from '../model/interventionUtils';
import type { Intervention, InterventionStatus } from '../model/types';
import styles from './Board.module.css';

/** Drag payload type, so the board ignores files or text dragged in from outside. */
export const INTERVENTION_DRAG_TYPE = 'application/x-nbs-intervention';

type InterventionCardProps = {
  intervention: Intervention;
  districtName: string;
  today: string; // 'YYYY-MM-DD', passed in so the component stays a pure function of props
  isBusy: boolean;
  isSaving: boolean; // this card is being moved right now
  onStatusChange: (id: number, status: InterventionStatus) => void;
  onDelete: (id: number) => void;
};

export function InterventionCard({
  intervention,
  districtName,
  today,
  isBusy,
  isSaving,
  onStatusChange,
  onDelete,
}: InterventionCardProps) {
  const isOverdue = isInterventionOverdue(intervention, today);

  const handleDragStart = (event: DragEvent<HTMLLIElement>) => {
    event.dataTransfer.setData(INTERVENTION_DRAG_TYPE, String(intervention.id));
    event.dataTransfer.effectAllowed = 'move';
  };

  const handleDelete = (event: MouseEvent<HTMLButtonElement>) => {
    event.currentTarget.closest('details')?.removeAttribute('open');
    onDelete(intervention.id);
  };

  return (
    <li
      className={isSaving ? `${styles.card} ${styles.saving}` : styles.card}
      draggable={!isBusy}
      onDragStart={handleDragStart}
      aria-busy={isSaving}
    >
      <div className={styles.cardHead}>
        <p className={styles.cardTitle}>{intervention.title}</p>
        <details className={styles.menu}>
          <summary className={styles.menuButton} aria-label={`Actions for ${intervention.title}`}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="3" cy="8" r="1.5" fill="currentColor" />
              <circle cx="8" cy="8" r="1.5" fill="currentColor" />
              <circle cx="13" cy="8" r="1.5" fill="currentColor" />
            </svg>
          </summary>
          <div className={styles.menuList}>
            {/* Keyboard and touch alternative to drag-and-drop */}
            <label className={styles.menuField}>
              Move to
              <select
                className={styles.control}
                value={intervention.status}
                disabled={isBusy}
                onChange={(event) =>
                  onStatusChange(intervention.id, event.target.value as InterventionStatus)
                }
              >
                {INTERVENTION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className={styles.menuItem}
              disabled={isBusy}
              onClick={handleDelete}
            >
              Delete intervention
            </button>
          </div>
        </details>
      </div>
      <p className={styles.cardMeta}>
        <span>{NBS_TYPE_LABELS[intervention.type]}</span>
        <span>{districtName}</span>
      </p>
      <p className={styles.cardMeta}>
        <span className={intervention.priority === 'high' ? styles.high : undefined}>
          {PRIORITY_LABELS[intervention.priority]}
        </span>
        <span>{intervention.cost} mln ₸</span>
      </p>
      <p className={isOverdue ? `${styles.cardDue} ${styles.overdue}` : styles.cardDue}>
        {isOverdue
          ? `Overdue, decision by ${intervention.dueDate}`
          : `Decision by ${intervention.dueDate}`}
      </p>
    </li>
  );
}
