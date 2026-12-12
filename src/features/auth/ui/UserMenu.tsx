import { Avatar, Button } from '@/shared/ui';
import styles from './UserMenu.module.css';

type UserMenuProps = {
  name: string;
  onLogout: () => void;
};

export function UserMenu({ name, onLogout }: UserMenuProps) {
  return (
    <div className={styles.menu}>
      <Avatar name={name} size={32} />
      <span className={styles.name}>{name}</span>
      <Button variant="secondary" onClick={onLogout}>
        Log out
      </Button>
    </div>
  );
}
