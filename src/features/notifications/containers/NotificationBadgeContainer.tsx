import { useAppSelector } from '@/app/hooks';
import { useNotifications } from '../hooks/useNotifications';
import { selectUnreadCount } from '../model/selectors';
import { NotificationBadge } from '../ui/NotificationBadge';

export function NotificationBadgeContainer() {
  useNotifications(); // makes sure the list is loaded, so the count is right on any page
  const unreadCount = useAppSelector(selectUnreadCount);

  return <NotificationBadge unreadCount={unreadCount} />;
}
