import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '@/app/store';

export const selectNotifications = (state: RootState) => state.notifications.items;
export const selectNotificationsStatus = (state: RootState) => state.notifications.status;
export const selectNotificationsError = (state: RootState) => state.notifications.error;
export const selectNotificationsUserId = (state: RootState) => state.notifications.userId;
export const selectMarkStatus = (state: RootState) => state.notifications.markStatus;
export const selectMarkError = (state: RootState) => state.notifications.markError;

export const selectUnreadCount = createSelector(
  [selectNotifications],
  (items) => items.filter((item) => !item.read).length,
);
