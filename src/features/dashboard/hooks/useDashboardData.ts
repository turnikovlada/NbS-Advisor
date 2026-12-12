import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import {
  fetchInterventions,
  selectInterventionsError,
  selectInterventionsStatus,
} from '@/features/interventions';
import { todayIsoDate } from '@/shared/lib/date';
import {
  selectInterventionStats,
  selectInterventionsByStatus,
  selectScoreByDistrict,
} from '../model/selectors';

export function useDashboardData() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectInterventionsStatus);
  const error = useAppSelector(selectInterventionsError);
  const today = todayIsoDate();
  const stats = useAppSelector((state) => selectInterventionStats(state, today));
  const byStatus = useAppSelector(selectInterventionsByStatus);
  const byDistrict = useAppSelector(selectScoreByDistrict);

  // If the user opens "/" first, nothing is loaded yet: load through the interventions public API
  useEffect(() => {
    if (status === 'idle') void dispatch(fetchInterventions());
  }, [status, dispatch]);

  const reload = () => {
    void dispatch(fetchInterventions());
  };

  return { status, error, reload, stats, byStatus, byDistrict };
}
