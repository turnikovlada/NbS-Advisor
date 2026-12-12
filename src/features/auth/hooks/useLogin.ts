import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { login } from '../model/authThunks';
import { selectAuthError, selectAuthStatus } from '../model/selectors';

export function useLogin() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectAuthStatus);
  const error = useAppSelector(selectAuthError);

  const submit = (email: string) => {
    void dispatch(login(email));
  };

  return { submit, status, error };
}
