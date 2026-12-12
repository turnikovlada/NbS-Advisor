import { useState, type ReactNode } from 'react';
import { STATUS_LABELS, INTERVENTION_STATUSES } from '../model/constants';
import type { Intervention, InterventionStatus } from '../model/types';
import { InterventionColumn } from './InterventionColumn';
import styles from './Board.module.css';

type InterventionBoardProps = {
  interventions: Intervention[];
  districtNames: Record<number, string>;
  today: string;
  isBusy: boolean;
  isFiltered: boolean;
  proposeSlot?: ReactNode; // rendered at the bottom of the Proposed column
  onStatusChange: (id: number, status: InterventionStatus) => void;
  onDelete: (id: number) => void;
};

/** Kanban board: one column per status, cards move by drag-and-drop or the card menu. */
export function InterventionBoard({
  interventions,
  districtNames,
  today,
  isBusy,
  isFiltered,
  proposeSlot,
  onStatusChange,
  onDelete,
}: InterventionBoardProps) {
  // Which card is being saved, so only that card shows the saving state
  const [movingId, setMovingId] = useState<number | null>(null);

  const handleMove = (id: number, status: InterventionStatus) => {
    setMovingId(id);
    onStatusChange(id, status);
  };

  return (
    <div className={styles.board}>
      {INTERVENTION_STATUSES.map((status) => (
        <InterventionColumn
          key={status}
          status={status}
          title={STATUS_LABELS[status]}
          interventions={interventions.filter((intervention) => intervention.status === status)}
          districtNames={districtNames}
          today={today}
          isBusy={isBusy}
          movingId={movingId}
          emptyText={isFiltered ? 'No interventions with this priority.' : 'No interventions.'}
          footer={status === 'proposed' ? proposeSlot : undefined}
          onMove={handleMove}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
