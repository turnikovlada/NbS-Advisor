import { formatDateTime } from '@/shared/lib/date';
import { Button } from '@/shared/ui';
import type { Notification } from '../model/types';
import styles from './Notifications.module.css';

type NotificationItemProps = {
  notification: Notification;
  isBusy: boolean;
  onMarkAsRead: (id: Notification['id']) => void;
};

export function NotificationItem({ notification, isBusy, onMarkAsRead }: NotificationItemProps) {
  const { id, message, read, createdAt } = notification;

  return (
    <li className={read ? styles.item : `${styles.item} ${styles.unread}`}>
      <div>
        <p className={styles.message}>
          {!read && <span className={styles.unreadDot} aria-hidden="true" />}
          {!read && <span className="visually-hidden">Unread: </span>}
          {message}
        </p>
        <p className={styles.time}>{formatDateTime(createdAt)}</p>
      </div>
      {!read && (
        <Button variant="secondary" disabled={isBusy} onClick={() => onMarkAsRead(id)}>
          Mark as read
        </Button>
      )}
    </li>
  );
}
