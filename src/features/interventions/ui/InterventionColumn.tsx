import { useState, type DragEvent, type ReactNode } from 'react';
import type { Intervention, InterventionStatus } from '../model/types';
import { INTERVENTION_DRAG_TYPE, InterventionCard } from './InterventionCard';
import styles from './Board.module.css';

type InterventionColumnProps = {
  status: InterventionStatus;
  title: string;
  interventions: Intervention[];
  districtNames: Record<number, string>;
  today: string;
  isBusy: boolean;
  movingId: number | null;
  emptyText: string;
  footer?: ReactNode; // e.g. the "Add intervention" form in the Proposed column
  onMove: (id: number, status: InterventionStatus) => void;
  onDelete: (id: number) => void;
};

export function InterventionColumn({
  status,
  title,
  interventions,
  districtNames,
  today,
  isBusy,
  movingId,
  emptyText,
  footer,
  onMove,
  onDelete,
}: InterventionColumnProps) {
  // Pure UI state: highlight the column while a card is dragged over it
  const [isOver, setIsOver] = useState(false);

  const handleDragOver = (event: DragEvent<HTMLElement>) => {
    if (isBusy || !event.dataTransfer.types.includes(INTERVENTION_DRAG_TYPE)) return;
    event.preventDefault(); // allows dropping here
    event.dataTransfer.dropEffect = 'move';
    setIsOver(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLElement>) => {
    // Ignore moves between the column's own children
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsOver(false);
  };

  const handleDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    setIsOver(false);
    const id = Number(event.dataTransfer.getData(INTERVENTION_DRAG_TYPE));
    const alreadyHere = interventions.some((intervention) => intervention.id === id);
    if (id && !alreadyHere) onMove(id, status);
  };

  return (
    <section
      className={isOver ? `${styles.column} ${styles.over}` : styles.column}
      aria-label={title}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <h2 className={styles.columnTitle}>
        {title}
        <span className={styles.count}>{interventions.length}</span>
      </h2>
      {interventions.length === 0 ? (
        <p className={styles.empty}>{emptyText}</p>
      ) : (
        <ul className={styles.cards}>
          {interventions.map((intervention) => (
            <InterventionCard
              key={intervention.id}
              intervention={intervention}
              districtName={districtNames[intervention.districtId] ?? 'No district'}
              today={today}
              isBusy={isBusy}
              isSaving={isBusy && movingId === intervention.id}
              onStatusChange={onMove}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
      {footer}
    </section>
  );
}
