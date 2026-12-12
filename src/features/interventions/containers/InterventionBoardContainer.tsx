import { useAppSelector } from '@/app/hooks';
import { todayIsoDate } from '@/shared/lib/date';
import { ErrorMessage, Spinner } from '@/shared/ui';
import { useInterventionFilters } from '../hooks/useInterventionFilters';
import { useInterventionMutations } from '../hooks/useInterventionMutations';
import { useInterventions } from '../hooks/useInterventions';
import { selectDistrictNames } from '../model/selectors';
import { PriorityFilter } from '../ui/PriorityFilter';
import { InterventionBoard } from '../ui/InterventionBoard';
import styles from '../ui/Board.module.css';
import { CreateInterventionFormContainer } from './CreateInterventionFormContainer';

type InterventionBoardContainerProps = {
  title: string;
};

export function InterventionBoardContainer({ title }: InterventionBoardContainerProps) {
  const { status, error, reload } = useInterventions();
  const { filters, filteredInterventions, changeFilters } = useInterventionFilters();
  const mutations = useInterventionMutations();
  const districtNames = useAppSelector(selectDistrictNames);

  const renderBody = () => {
    if (status === 'idle' || status === 'loading')
      return <Spinner label="Loading interventions…" />;
    if (status === 'failed') {
      return <ErrorMessage message={error ?? 'Could not load interventions'} onRetry={reload} />;
    }
    return (
      <>
        {mutations.status === 'failed' && mutations.error && (
          <ErrorMessage message={mutations.error} />
        )}
        <InterventionBoard
          interventions={filteredInterventions}
          districtNames={districtNames}
          today={todayIsoDate()}
          isBusy={mutations.status === 'loading'}
          isFiltered={filters.priority !== 'all'}
          proposeSlot={<CreateInterventionFormContainer />}
          onStatusChange={mutations.changeStatus}
          onDelete={mutations.remove}
        />
      </>
    );
  };

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <h1 className={styles.pageTitle}>{title}</h1>
        {/* Columns replace the status filter; only priority is filtered here */}
        {status === 'succeeded' && (
          <PriorityFilter
            value={filters.priority}
            onChange={(priority) => changeFilters({ priority })}
          />
        )}
      </div>
      {renderBody()}
    </div>
  );
}
