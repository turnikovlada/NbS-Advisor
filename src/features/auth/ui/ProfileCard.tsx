import { Avatar, Card } from '@/shared/ui';
import type { User } from '../model/types';
import styles from './ProfileCard.module.css';

type ProfileCardProps = {
  user: User;
};

export function ProfileCard({ user }: ProfileCardProps) {
  return (
    <Card>
      <div className={styles.profile}>
        <Avatar name={user.name} size={72} />
        <div>
          <p className={styles.name}>{user.name}</p>
          <p className={styles.meta}>{user.role}</p>
          <p className={styles.meta}>{user.email}</p>
        </div>
      </div>
    </Card>
  );
}
