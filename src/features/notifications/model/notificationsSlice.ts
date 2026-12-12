import { createSlice } from '@reduxjs/toolkit';
import { updateInterventionStatus } from '@/features/interventions';
import type { AsyncStatus } from '@/shared/types/async';
import { fetchNotifications, markNotificationAsRead } from './notificationsThunks';
import type { Notification } from './types';

type NotificationsState = {
  items: Notification[];
  userId: number | null; // whose notifications are loaded
  // loading the list
  status: AsyncStatus;
  error: string | null;
  // "mark as read"
  markStatus: AsyncStatus;
  markError: string | null;
};

const initialState: NotificationsState = {
  items: [],
  userId: null,
  status: 'idle',
  error: null,
  markStatus: 'idle',
  markError: null,
};

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state, action) => {
        state.status = 'loading';
        state.error = null;
        state.userId = action.meta.arg;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.status = 'succeeded';
        // keep client-side notifications created before the list arrived
        const clientOnly = state.items.filter((item) => typeof item.id === 'string');
        state.items = [...clientOnly, ...action.payload];
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Could not load notifications';
      })
      .addCase(markNotificationAsRead.pending, (state) => {
        state.markStatus = 'loading';
        state.markError = null;
      })
      .addCase(markNotificationAsRead.fulfilled, (state, action) => {
        state.markStatus = 'succeeded';
        const item = state.items.find((notification) => notification.id === action.payload);
        if (item) item.read = true;
      })
      .addCase(markNotificationAsRead.rejected, (state, action) => {
        state.markStatus = 'failed';
        state.markError = action.payload ?? 'Could not mark as read';
      })
      // Cross-feature communication: react to an action from the interventions PUBLIC API.
      // interventions doesn't know notifications exist — the dependency goes one way only.
      .addCase(updateInterventionStatus.fulfilled, (state, action) => {
        const intervention = action.payload;
        if (intervention.status !== 'approved' || state.userId === null) return;
        // Pure: everything comes from the action. requestId is a unique id RTK generated
        // (with nanoid) when the thunk was dispatched; updatedAt was set in the thunk.
        state.items.unshift({
          id: action.meta.requestId,
          userId: state.userId,
          message: `Intervention "${intervention.title}" was approved`,
          read: false,
          createdAt: intervention.updatedAt ?? intervention.createdAt,
        });
      });
  },
});

export const notificationsReducer = notificationsSlice.reducer;
