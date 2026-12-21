import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import {
  fetchInterventions,
  selectDistricts,
  selectInterventionsStatus,
} from '@/features/interventions';
import { fetchObservations } from '../model/observationsThunks';
import {
  selectObservations,
  selectObservationsError,
  selectObservationsStatus,
} from '../model/selectors';

/** Loads the 5,000 observations (and the districts they belong to) once. */
export function useObservations() {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectObservations);
  const status = useAppSelector(selectObservationsStatus);
  const error = useAppSelector(selectObservationsError);
  const districts = useAppSelector(selectDistricts);
  const districtsStatus = useAppSelector(selectInterventionsStatus);

  useEffect(() => {
    if (status === 'idle') void dispatch(fetchObservations());
  }, [status, dispatch]);

  useEffect(() => {
    // District names come from the interventions feature (public API only)
    if (districtsStatus === 'idle') void dispatch(fetchInterventions());
  }, [districtsStatus, dispatch]);

  const reload = () => void dispatch(fetchObservations());

  return { items, districts, status, error, reload };
}
