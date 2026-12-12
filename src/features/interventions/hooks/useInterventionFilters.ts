import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { resetFilters, setFilters } from '../model/interventionsSlice';
import { selectFilteredInterventions, selectInterventionFilters } from '../model/selectors';
import type { InterventionFilters } from '../model/types';

export function useInterventionFilters() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector(selectInterventionFilters);
  const filteredInterventions = useAppSelector(selectFilteredInterventions);

  return {
    filters,
    filteredInterventions,
    changeFilters: (changes: Partial<InterventionFilters>) => dispatch(setFilters(changes)),
    reset: () => dispatch(resetFilters()),
  };
}
