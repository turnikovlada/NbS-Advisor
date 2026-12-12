import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { markNotificationAsRead } from '../model/notificationsThunks';
import { selectMarkError, selectMarkStatus } from '../model/selectors';
import type { Notification } from '../model/types';

export function useMarkAsRead() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectMarkStatus);
  const error = useAppSelector(selectMarkError);

  const markAsRead = (id: Notification['id']) => {
    void dispatch(markNotificationAsRead(id));
  };

  return { markAsRead, status, error };
}
