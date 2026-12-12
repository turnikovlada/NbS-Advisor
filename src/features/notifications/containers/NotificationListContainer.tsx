import { useAppSelector } from '@/app/hooks';
import { ErrorMessage, Spinner } from '@/shared/ui';
import { useMarkAsRead } from '../hooks/useMarkAsRead';
import { useNotifications } from '../hooks/useNotifications';
import { selectNotifications } from '../model/selectors';
import { NotificationList } from '../ui/NotificationList';

export function NotificationListContainer() {
  const { status, error, reload } = useNotifications();
  const notifications = useAppSelector(selectNotifications);
  const mark = useMarkAsRead();

  if (status === 'idle' || status === 'loading') {
    return <Spinner label="Loading notifications…" />;
  }
  if (status === 'failed') {
    return <ErrorMessage message={error ?? 'Could not load notifications'} onRetry={reload} />;
  }

  return (
    <div className="stack">
      {mark.status === 'failed' && mark.error && <ErrorMessage message={mark.error} />}
      <NotificationList
        notifications={notifications}
        isBusy={mark.status === 'loading'}
        onMarkAsRead={mark.markAsRead}
      />
    </div>
  );
}
