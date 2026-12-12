import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { resetSaveStatus } from '../model/settingsSlice';
import { saveSettings } from '../model/settingsThunks';
import { selectSettingsSaveError, selectSettingsSaveStatus } from '../model/selectors';
import type { SettingsChanges } from '../model/types';

export function useSaveSettings() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectSettingsSaveStatus);
  const error = useAppSelector(selectSettingsSaveError);

  // Fresh form on every visit
  useEffect(() => {
    dispatch(resetSaveStatus());
  }, [dispatch]);

  const save = (changes: SettingsChanges) => {
    void dispatch(saveSettings(changes));
  };

  return { save, status, error };
}
