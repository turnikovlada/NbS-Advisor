import { useAppDispatch } from '@/app/hooks';
import { logout } from '../model/authSlice';
import { clearSession } from '../model/session';

/** Clears the saved session, then resets the whole store (see app/store.ts). */
export function useLogout(): () => void {
  const dispatch = useAppDispatch();

  return () => {
    clearSession();
    dispatch(logout());
  };
}
