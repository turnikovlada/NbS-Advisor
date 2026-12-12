import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { selectCurrentUserId } from '@/features/auth';
import { fetchSettings } from '../model/settingsThunks';
import { selectSettings, selectSettingsError, selectSettingsStatus } from '../model/selectors';

/** Loads the current user's settings once. */
export function useSettings() {
  const dispatch = useAppDispatch();
  const userId = useAppSelector(selectCurrentUserId);
  const settings = useAppSelector(selectSettings);
  const status = useAppSelector(selectSettingsStatus);
  const error = useAppSelector(selectSettingsError);

  useEffect(() => {
    if (status === 'idle' && userId !== null) void dispatch(fetchSettings(userId));
  }, [status, userId, dispatch]);

  const reload = () => {
    if (userId !== null) void dispatch(fetchSettings(userId));
  };

  return { settings, status, error, reload };
}
