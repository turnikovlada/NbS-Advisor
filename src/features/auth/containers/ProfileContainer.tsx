import { useAppSelector } from '@/app/hooks';
import { useUpdateProfile } from '../hooks/useUpdateProfile';
import { selectCurrentUser } from '../model/selectors';
import { EditNameForm } from '../ui/EditNameForm';
import { ProfileCard } from '../ui/ProfileCard';

export function ProfileContainer() {
  const user = useAppSelector(selectCurrentUser);
  const { save, status, error } = useUpdateProfile();

  // RequireAuth guarantees a user here; the check only satisfies TypeScript
  if (user === null) return null;

  return (
    <>
      <ProfileCard user={user} />
      <EditNameForm
        initialName={user.name}
        isSaving={status === 'loading'}
        isSaved={status === 'succeeded'}
        error={error}
        onSave={save}
      />
    </>
  );
}
