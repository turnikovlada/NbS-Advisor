import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { fetchInterventions } from '../model/interventionsThunks';
import { selectInterventionsError, selectInterventionsStatus } from '../model/selectors';

/** Loads interventions once (when nothing is loaded yet) and exposes the request state. */
export function useInterventions() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectInterventionsStatus);
  const error = useAppSelector(selectInterventionsError);

  useEffect(() => {
    if (status === 'idle') void dispatch(fetchInterventions());
  }, [status, dispatch]);

  const reload = () => {
    void dispatch(fetchInterventions());
  };

  return { status, error, reload };
}
