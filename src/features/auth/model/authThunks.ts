import { createAsyncThunk } from '@reduxjs/toolkit';
import type { RootState } from '@/app/store';
import { getErrorMessage } from '@/shared/lib/getErrorMessage';
import { authApi } from '../api/authApi';
import { saveSession } from './session';
import type { Session, User } from './types';

export const login = createAsyncThunk<Session, string, { rejectValue: string }>(
  'auth/login',
  async (email, { rejectWithValue }) => {
    try {
      const users = await authApi.findUsersByEmail(email.trim().toLowerCase());
      if (users.length === 0) {
        return rejectWithValue('No account with this email. Try aigerim@example.com');
      }
      // Mock API has no real auth, so we generate a fake token on the client
      const session: Session = { user: users[0], token: `fake-token-${users[0].id}-${Date.now()}` };
      saveSession(session);
      return session;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const updateProfile = createAsyncThunk<
  User,
  string, // new name
  { state: RootState; rejectValue: string }
>('auth/updateProfile', async (name, { getState, rejectWithValue }) => {
  const { user, token } = getState().auth;
  if (user === null || token === null) {
    return rejectWithValue('You are not logged in');
  }
  try {
    const updated = await authApi.updateUser(user.id, { name: name.trim() });
    saveSession({ user: updated, token });
    return updated;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});
