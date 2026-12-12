// Public API of the notifications feature. Other code imports only from '@/features/notifications'.
export { notificationsReducer } from './model/notificationsSlice';
export { selectUnreadCount } from './model/selectors';
export type { Notification } from './model/types';

export { NotificationBadgeContainer } from './containers/NotificationBadgeContainer';
export { NotificationListContainer } from './containers/NotificationListContainer';
