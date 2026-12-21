import { combineReducers, configureStore, type UnknownAction } from '@reduxjs/toolkit';
import { authReducer, logout, preloadAuthState } from '@/features/auth';
import { notificationsReducer } from '@/features/notifications';
import { settingsReducer } from '@/features/settings';
import { interventionsReducer } from '@/features/interventions';
import { observationsReducer } from '@/features/observations';

// Feature reducers are registered here, one key per feature.
// (dashboard and prioritization have no reducer: they derive everything from `interventions`)
const appReducer = combineReducers({
  auth: authReducer,
  interventions: interventionsReducer,
  notifications: notificationsReducer,
  settings: settingsReducer,
  observations: observationsReducer,
});

type AppState = ReturnType<typeof appReducer>;
type AppPreloadedState = Parameters<typeof appReducer>[0];

// Centralized reset: on logout every slice goes back to its initialState.
// Features don't import auth to clear their data — this keeps them decoupled.
function rootReducer(state: AppPreloadedState, action: UnknownAction): AppState {
  if (logout.match(action)) {
    return appReducer(undefined, action);
  }
  return appReducer(state, action);
}

export const store = configureStore({
  reducer: rootReducer,
  // Side effect at the app edge: restore the saved session once, at startup
  preloadedState: { auth: preloadAuthState() },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
