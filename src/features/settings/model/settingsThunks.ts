import { createAsyncThunk } from '@reduxjs/toolkit';
import type { RootState } from '@/app/store';
import { getErrorMessage } from '@/shared/lib/getErrorMessage';
import { settingsApi } from '../api/settingsApi';
import type { SettingsChanges, UserSettings } from './types';

export const fetchSettings = createAsyncThunk<
  UserSettings,
  number, // userId
  { state: RootState; rejectValue: string }
>(
  'settings/fetchByUser',
  async (userId, { rejectWithValue }) => {
    try {
      const [settings] = await settingsApi.getByUser(userId);
      if (settings === undefined) return rejectWithValue('No settings found for this account');
      return settings;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
  {
    condition: (_, { getState }) => getState().settings.status !== 'loading',
  },
);

export const saveSettings = createAsyncThunk<
  UserSettings,
  SettingsChanges,
  { state: RootState; rejectValue: string }
>('settings/save', async (changes, { getState, rejectWithValue }) => {
  const current = getState().settings.data;
  if (current === null) return rejectWithValue('Settings are not loaded yet');
  try {
    return await settingsApi.update(current.id, changes);
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});
