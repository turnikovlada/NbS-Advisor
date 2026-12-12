import { LoginFormContainer } from '@/features/auth';
import styles from './LoginPage.module.css';

export function LoginPage() {
  return (
    <div className={styles.page}>
      <main className={styles.panel}>
        <p className={styles.brand}>NbS Advisor</p>
        <h1>Sign in</h1>
        <LoginFormContainer />
      </main>
    </div>
  );
}
