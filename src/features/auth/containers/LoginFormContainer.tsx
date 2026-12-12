import { Navigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks';
import { useLogin } from '../hooks/useLogin';
import { selectIsAuthenticated } from '../model/selectors';
import { LoginForm } from '../ui/LoginForm';

type LocationState = { from?: string } | null;

export function LoginFormContainer() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const { submit, status, error } = useLogin();
  const location = useLocation();

  // After a successful login (or if already logged in) go back to the page the user wanted
  if (isAuthenticated) {
    const from = (location.state as LocationState)?.from ?? '/';
    return <Navigate to={from} replace />;
  }

  return <LoginForm isLoading={status === 'loading'} error={error} onSubmit={submit} />;
}
