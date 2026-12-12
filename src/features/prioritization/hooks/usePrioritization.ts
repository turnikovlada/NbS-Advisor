import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import {
  fetchInterventions,
  selectInterventionsError,
  selectInterventionsStatus,
} from '@/features/interventions';
import { selectRankedInterventions } from '../model/selectors';

/** Ranked interventions; loads the data through the interventions public API if needed. */
export function usePrioritization() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectInterventionsStatus);
  const error = useAppSelector(selectInterventionsError);
  const ranked = useAppSelector(selectRankedInterventions);

  useEffect(() => {
    if (status === 'idle') void dispatch(fetchInterventions());
  }, [status, dispatch]);

  const reload = () => {
    void dispatch(fetchInterventions());
  };

  return { status, error, ranked, reload };
}
