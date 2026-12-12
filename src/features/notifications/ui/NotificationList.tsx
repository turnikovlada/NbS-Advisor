import type { Notification } from '../model/types';
import { NotificationItem } from './NotificationItem';
import styles from './Notifications.module.css';

type NotificationListProps = {
  notifications: Notification[];
  isBusy: boolean;
  onMarkAsRead: (id: Notification['id']) => void;
};

export function NotificationList({ notifications, isBusy, onMarkAsRead }: NotificationListProps) {
  if (notifications.length === 0) {
    return (
      <p className={styles.empty}>
        No notifications yet. Approve an intervention and you will see it here.
      </p>
    );
  }

  return (
    <ul className={styles.list}>
      {notifications.map((notification) => (
        <NotificationItem
          key={notification.id}
          notification={notification}
          isBusy={isBusy}
          onMarkAsRead={onMarkAsRead}
        />
      ))}
    </ul>
  );
}
