import { createAsyncThunk } from '@reduxjs/toolkit';
import type { RootState } from '@/app/store';
import { getErrorMessage } from '@/shared/lib/getErrorMessage';
import { notificationsApi } from '../api/notificationsApi';
import type { Notification } from './types';

export const fetchNotifications = createAsyncThunk<
  Notification[],
  number, // userId
  { state: RootState; rejectValue: string }
>(
  'notifications/fetchByUser',
  async (userId, { rejectWithValue }) => {
    try {
      return await notificationsApi.getByUser(userId);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
  {
    // The header badge and the list page may both ask at once — send one request
    condition: (_, { getState }) => getState().notifications.status !== 'loading',
  },
);

export const markNotificationAsRead = createAsyncThunk<
  Notification['id'],
  Notification['id'],
  { rejectValue: string }
>('notifications/markAsRead', async (id, { rejectWithValue }) => {
  // Client-side notifications (string id) don't exist in the API — nothing to save
  if (typeof id === 'string') return id;
  try {
    await notificationsApi.markAsRead(id);
    return id;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});
