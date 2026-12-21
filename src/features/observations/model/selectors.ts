import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '@/app/store';
import { selectDistricts } from '@/features/interventions';
import { buildRows } from './observationUtils';

export const selectObservations = (state: RootState) => state.observations.items;
export const selectObservationsStatus = (state: RootState) => state.observations.status;
export const selectObservationsError = (state: RootState) => state.observations.error;
export const selectObservationsLoadedAt = (state: RootState) => state.observations.loadedAt;
export const selectPinnedIds = (state: RootState) => state.observations.pinnedIds;

/** Table rows, rebuilt only when the records or the districts change (memoised). */
export const selectObservationRows = createSelector(
  [selectObservations, selectDistricts],
  (items, districts) => buildRows(items, districts),
);

/** Pinned ids as a Set: `has()` is O(1), `Array.includes` was O(pinned) per row. */
export const selectPinnedIdSet = createSelector([selectPinnedIds], (ids) => new Set(ids));
