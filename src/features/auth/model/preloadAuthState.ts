import { initialAuthState, type AuthState } from './authSlice';
import { loadSession } from './session';

/**
 * Auth state restored from localStorage. Called once by app/store.ts as `preloadedState`,
 * so reading storage (a side effect) happens at the app edge, not inside the reducer.
 */
export function preloadAuthState(): AuthState {
  const session = loadSession();
  return session === null
    ? initialAuthState
    : { ...initialAuthState, user: session.user, token: session.token };
}
