import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '@/app/store';

export const selectInterventions = (state: RootState) => state.interventions.items;
export const selectDistricts = (state: RootState) => state.interventions.districts;
export const selectInterventionsStatus = (state: RootState) => state.interventions.status;
export const selectInterventionsError = (state: RootState) => state.interventions.error;
export const selectInterventionFilters = (state: RootState) => state.interventions.filters;
export const selectInterventionMutationStatus = (state: RootState) =>
  state.interventions.mutationStatus;
export const selectInterventionMutationError = (state: RootState) =>
  state.interventions.mutationError;

/** Memoized: recalculated only when the interventions or the filters change. */
export const selectFilteredInterventions = createSelector(
  [selectInterventions, selectInterventionFilters],
  (interventions, filters) =>
    interventions.filter(
      (intervention) =>
        (filters.status === 'all' || intervention.status === filters.status) &&
        (filters.priority === 'all' || intervention.priority === filters.priority),
    ),
);

/** { [districtId]: districtName } — lets the list show names without searching every time. */
export const selectDistrictNames = createSelector(
  [selectDistricts],
  (districts) =>
    Object.fromEntries(districts.map((district) => [district.id, district.name])) as Record<
      number,
      string
    >,
);
