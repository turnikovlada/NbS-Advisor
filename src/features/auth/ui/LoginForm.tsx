import { useState, type FormEvent } from 'react';
import { Button, ErrorMessage } from '@/shared/ui';
import styles from '@/shared/ui/Form.module.css';

type LoginFormProps = {
  isLoading: boolean;
  error: string | null;
  onSubmit: (email: string) => void;
};

export function LoginForm({ isLoading, error, onSubmit }: LoginFormProps) {
  const [email, setEmail] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit(email);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label className={styles.field}>
        Email
        <input
          className={styles.input}
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={isLoading}
        />
      </label>
      {error && <ErrorMessage message={error} />}
      <Button type="submit" disabled={isLoading}>
        {isLoading ? 'Signing in…' : 'Sign in'}
      </Button>
      <p className={styles.hint}>Demo account: aigerim@example.com. No password needed.</p>
    </form>
  );
}
