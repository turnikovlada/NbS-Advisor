import { createAsyncThunk } from '@reduxjs/toolkit';
import type { RootState } from '@/app/store';
import { getErrorMessage } from '@/shared/lib/getErrorMessage';
import { observationsApi } from '../api/observationsApi';
import type { Observation } from './types';

type FetchResult = { items: Observation[]; loadedAt: string };

export const fetchObservations = createAsyncThunk<
  FetchResult,
  void,
  { state: RootState; rejectValue: string }
>(
  'observations/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const items = await observationsApi.getAll();
      // Side effect (current time) lives in the thunk, so the reducer stays pure
      return { items, loadedAt: new Date().toISOString() };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
  { condition: (_, { getState }) => getState().observations.status !== 'loading' },
);
