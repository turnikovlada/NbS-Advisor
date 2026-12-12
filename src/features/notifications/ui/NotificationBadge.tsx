import { Link } from 'react-router-dom';
import styles from './Notifications.module.css';

type NotificationBadgeProps = {
  unreadCount: number;
};

export function NotificationBadge({ unreadCount }: NotificationBadgeProps) {
  const label =
    unreadCount === 0 ? 'Notifications, none unread' : `Notifications, ${unreadCount} unread`;

  return (
    <Link to="/notifications" className={styles.badge} aria-label={label} title={label}>
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 3a6 6 0 0 0-6 6v3.5L4.5 16h15L18 12.5V9a6 6 0 0 0-6-6Zm-2 15a2 2 0 0 0 4 0"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {unreadCount > 0 && <span className={styles.count}>{unreadCount}</span>}
    </Link>
  );
}
