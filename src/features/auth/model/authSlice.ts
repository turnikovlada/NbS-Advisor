import { createSlice } from '@reduxjs/toolkit';
import type { AsyncStatus } from '@/shared/types/async';
import { login, updateProfile } from './authThunks';
import type { User } from './types';

export type AuthState = {
  user: User | null;
  token: string | null;
  // login request
  status: AsyncStatus;
  error: string | null;
  // profile update request (separate, so the page doesn't "forget" the user while saving)
  updateStatus: AsyncStatus;
  updateError: string | null;
};

// Logged-out state. The saved session is applied once at app start
// (see preloadAuthState.ts + app/store.ts), so this slice never touches localStorage.
export const initialAuthState: AuthState = {
  user: null,
  token: null,
  status: 'idle',
  error: null,
  updateStatus: 'idle',
  updateError: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState: initialAuthState,
  reducers: {
    // No state change here: the root reducer in app/store.ts resets the whole store on this action
    logout: () => {},
    // Called when the profile form opens, so an old "saved"/error message doesn't linger
    resetUpdateStatus: (state) => {
      state.updateStatus = 'idle';
      state.updateError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Login failed';
      })
      .addCase(updateProfile.pending, (state) => {
        state.updateStatus = 'loading';
        state.updateError = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.updateStatus = 'succeeded';
        state.user = action.payload;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.updateStatus = 'failed';
        state.updateError = action.payload ?? 'Could not save the profile';
      });
  },
});

export const authReducer = authSlice.reducer;
export const { logout, resetUpdateStatus } = authSlice.actions;
