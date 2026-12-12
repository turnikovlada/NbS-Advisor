import { createAsyncThunk } from '@reduxjs/toolkit';
import type { RootState } from '@/app/store';
import { selectCurrentUserId } from '@/features/auth';
import { getErrorMessage } from '@/shared/lib/getErrorMessage';
import { interventionsApi } from '../api/interventionsApi';
import type { NewInterventionInput, District, Intervention, InterventionStatus } from './types';

type InterventionsPayload = {
  interventions: Intervention[];
  districts: District[];
};

// Interventions and districts are loaded together: cards need district names
export const fetchInterventions = createAsyncThunk<
  InterventionsPayload,
  void,
  { state: RootState; rejectValue: string }
>(
  'interventions/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const [interventions, districts] = await Promise.all([
        interventionsApi.getInterventions(),
        interventionsApi.getDistricts(),
      ]);
      return { interventions, districts };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
  {
    // Several components may ask for interventions at once (list, form, dashboard) — send one request
    condition: (_, { getState }) => getState().interventions.status !== 'loading',
  },
);

export const createIntervention = createAsyncThunk<
  Intervention,
  NewInterventionInput,
  { state: RootState; rejectValue: string }
>('interventions/create', async (input, { getState, rejectWithValue }) => {
  // The current user comes from the auth feature's PUBLIC selector, not its internals
  const assigneeId = selectCurrentUserId(getState());
  if (assigneeId === null) return rejectWithValue('You are not logged in');

  try {
    return await interventionsApi.createIntervention({
      ...input,
      status: 'proposed',
      assigneeId,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

type UpdateStatusArgs = {
  id: number;
  status: InterventionStatus;
};

// Public action: the notifications feature reacts to its `fulfilled` case
export const updateInterventionStatus = createAsyncThunk<
  Intervention,
  UpdateStatusArgs,
  { rejectValue: string }
>('interventions/updateStatus', async ({ id, status }, { rejectWithValue }) => {
  try {
    // The timestamp is created here (side effect), so reducers that react to this action stay pure
    return await interventionsApi.updateIntervention(id, {
      status,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const deleteIntervention = createAsyncThunk<number, number, { rejectValue: string }>(
  'interventions/delete',
  async (id, { rejectWithValue }) => {
    try {
      await interventionsApi.deleteIntervention(id);
      return id;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);
