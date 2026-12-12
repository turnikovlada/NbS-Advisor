import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { selectCurrentUserId } from '@/features/auth';
import { fetchNotifications } from '../model/notificationsThunks';
import { selectNotificationsError, selectNotificationsStatus } from '../model/selectors';

/** Loads the current user's notifications once. Used by the header badge and the list page. */
export function useNotifications() {
  const dispatch = useAppDispatch();
  const userId = useAppSelector(selectCurrentUserId);
  const status = useAppSelector(selectNotificationsStatus);
  const error = useAppSelector(selectNotificationsError);

  useEffect(() => {
    if (status === 'idle' && userId !== null) void dispatch(fetchNotifications(userId));
  }, [status, userId, dispatch]);

  const reload = () => {
    if (userId !== null) void dispatch(fetchNotifications(userId));
  };

  return { status, error, reload };
}
