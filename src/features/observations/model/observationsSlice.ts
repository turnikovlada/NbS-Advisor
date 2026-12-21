import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AsyncStatus } from '@/shared/types/async';
import { fetchObservations } from './observationsThunks';
import type { Observation } from './types';

type ObservationsState = {
  items: Observation[];
  status: AsyncStatus;
  error: string | null;
  loadedAt: string | null; // when the last successful load finished
  pinnedIds: number[]; // records the analyst marked for the evaluation
};

const initialState: ObservationsState = {
  items: [],
  status: 'idle',
  error: null,
  loadedAt: null,
  pinnedIds: [],
};

const observationsSlice = createSlice({
  name: 'observations',
  initialState,
  reducers: {
    togglePin(state, action: PayloadAction<number>) {
      const index = state.pinnedIds.indexOf(action.payload);
      if (index === -1) state.pinnedIds.push(action.payload);
      else state.pinnedIds.splice(index, 1);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchObservations.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchObservations.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.items;
        state.loadedAt = action.payload.loadedAt;
      })
      .addCase(fetchObservations.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Could not load observations';
      });
  },
});

export const { togglePin } = observationsSlice.actions;
export const observationsReducer = observationsSlice.reducer;
