import type { RootState } from '@/app/store';

export const selectCurrentUser = (state: RootState) => state.auth.user;
export const selectCurrentUserId = (state: RootState) => state.auth.user?.id ?? null;
export const selectAuthToken = (state: RootState) => state.auth.token;
export const selectIsAuthenticated = (state: RootState) => state.auth.user !== null;
export const selectAuthStatus = (state: RootState) => state.auth.status;
export const selectAuthError = (state: RootState) => state.auth.error;
export const selectProfileUpdateStatus = (state: RootState) => state.auth.updateStatus;
export const selectProfileUpdateError = (state: RootState) => state.auth.updateError;
