import type { RootState } from '@/app/store';

export const selectObservations = (state: RootState) => state.observations.items;
export const selectObservationsStatus = (state: RootState) => state.observations.status;
export const selectObservationsError = (state: RootState) => state.observations.error;
export const selectObservationsLoadedAt = (state: RootState) => state.observations.loadedAt;
export const selectPinnedIds = (state: RootState) => state.observations.pinnedIds;
