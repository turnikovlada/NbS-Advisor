import { useAppSelector } from '@/app/hooks';
import { useLogout } from '../hooks/useLogout';
import { selectCurrentUser } from '../model/selectors';
import { UserMenu } from '../ui/UserMenu';

export function UserMenuContainer() {
  const user = useAppSelector(selectCurrentUser);
  const logout = useLogout();

  if (user === null) return null;
  return <UserMenu name={user.name} onLogout={logout} />;
}
