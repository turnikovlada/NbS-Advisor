import { createSlice } from '@reduxjs/toolkit';
import type { AsyncStatus } from '@/shared/types/async';
import { fetchSettings, saveSettings } from './settingsThunks';
import type { UserSettings } from './types';

type SettingsState = {
  data: UserSettings | null;
  // loading
  status: AsyncStatus;
  error: string | null;
  // saving (separate, so the form stays on screen while saving)
  saveStatus: AsyncStatus;
  saveError: string | null;
};

const initialState: SettingsState = {
  data: null,
  status: 'idle',
  error: null,
  saveStatus: 'idle',
  saveError: null,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    // Called when the form opens, so an old "Saved" / error message doesn't linger
    resetSaveStatus: (state) => {
      state.saveStatus = 'idle';
      state.saveError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSettings.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchSettings.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.data = action.payload;
      })
      .addCase(fetchSettings.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Could not load settings';
      })
      .addCase(saveSettings.pending, (state) => {
        state.saveStatus = 'loading';
        state.saveError = null;
      })
      .addCase(saveSettings.fulfilled, (state, action) => {
        state.saveStatus = 'succeeded';
        state.data = action.payload;
      })
      .addCase(saveSettings.rejected, (state, action) => {
        state.saveStatus = 'failed';
        state.saveError = action.payload ?? 'Could not save settings';
      });
  },
});

export const settingsReducer = settingsSlice.reducer;
export const { resetSaveStatus } = settingsSlice.actions;
