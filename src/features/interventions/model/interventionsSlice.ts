import { createSlice, isAnyOf, type PayloadAction } from '@reduxjs/toolkit';
import type { AsyncStatus } from '@/shared/types/async';
import {
  createIntervention,
  deleteIntervention,
  fetchInterventions,
  updateInterventionStatus,
} from './interventionsThunks';
import type { District, Intervention, InterventionFilters } from './types';

type InterventionsState = {
  items: Intervention[];
  districts: District[];
  // loading the list
  status: AsyncStatus;
  error: string | null;
  // create / update / delete — separate, so the list stays on screen while saving
  mutationStatus: AsyncStatus;
  mutationError: string | null;
  filters: InterventionFilters;
};

const initialState: InterventionsState = {
  items: [],
  districts: [],
  status: 'idle',
  error: null,
  mutationStatus: 'idle',
  mutationError: null,
  filters: { status: 'all', priority: 'all' },
};

const interventionsSlice = createSlice({
  name: 'interventions',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<Partial<InterventionFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetch list
      .addCase(fetchInterventions.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchInterventions.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.interventions;
        state.districts = action.payload.districts;
      })
      .addCase(fetchInterventions.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Could not load interventions';
      })
      // mutation results
      .addCase(createIntervention.fulfilled, (state, action) => {
        state.items.unshift(action.payload); // newest first, like the API sort
      })
      .addCase(updateInterventionStatus.fulfilled, (state, action) => {
        const index = state.items.findIndex(
          (intervention) => intervention.id === action.payload.id,
        );
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(deleteIntervention.fulfilled, (state, action) => {
        state.items = state.items.filter((intervention) => intervention.id !== action.payload);
      })
      // shared pending / fulfilled / rejected handling for all three mutations
      .addMatcher(
        isAnyOf(
          createIntervention.pending,
          updateInterventionStatus.pending,
          deleteIntervention.pending,
        ),
        (state) => {
          state.mutationStatus = 'loading';
          state.mutationError = null;
        },
      )
      .addMatcher(
        isAnyOf(
          createIntervention.fulfilled,
          updateInterventionStatus.fulfilled,
          deleteIntervention.fulfilled,
        ),
        (state) => {
          state.mutationStatus = 'succeeded';
        },
      )
      .addMatcher(
        isAnyOf(
          createIntervention.rejected,
          updateInterventionStatus.rejected,
          deleteIntervention.rejected,
        ),
        (state, action) => {
          state.mutationStatus = 'failed';
          state.mutationError = action.payload ?? 'Could not save changes';
        },
      );
  },
});

export const interventionsReducer = interventionsSlice.reducer;
export const { setFilters, resetFilters } = interventionsSlice.actions;
