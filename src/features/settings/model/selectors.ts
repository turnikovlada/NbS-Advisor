import type { RootState } from '@/app/store';

export const selectSettings = (state: RootState) => state.settings.data;
export const selectSettingsStatus = (state: RootState) => state.settings.status;
export const selectSettingsError = (state: RootState) => state.settings.error;
export const selectSettingsSaveStatus = (state: RootState) => state.settings.saveStatus;
export const selectSettingsSaveError = (state: RootState) => state.settings.saveError;
