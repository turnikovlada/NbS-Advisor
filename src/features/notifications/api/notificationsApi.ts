import { httpClient } from '@/shared/api/httpClient';
import type { Notification } from '../model/types';

export const notificationsApi = {
  /** Only the current user's notifications, newest first. */
  getByUser: (userId: number): Promise<Notification[]> =>
    httpClient.get<Notification[]>(`/notifications?userId=${userId}&_sort=createdAt&_order=desc`),

  markAsRead: (id: number): Promise<Notification> =>
    httpClient.patch<Notification>(`/notifications/${id}`, { read: true }),
};
