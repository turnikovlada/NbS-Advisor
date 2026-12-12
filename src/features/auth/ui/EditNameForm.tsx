import { useState, type FormEvent } from 'react';
import { Button, Card, ErrorMessage } from '@/shared/ui';
import styles from '@/shared/ui/Form.module.css';

type EditNameFormProps = {
  initialName: string;
  isSaving: boolean;
  isSaved: boolean;
  error: string | null;
  onSave: (name: string) => void;
};

export function EditNameForm({ initialName, isSaving, isSaved, error, onSave }: EditNameFormProps) {
  const [name, setName] = useState(initialName);
  const trimmed = name.trim();
  const canSave = trimmed.length > 0 && trimmed !== initialName && !isSaving;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (canSave) onSave(trimmed);
  };

  return (
    <Card title="Edit profile">
      <form className={styles.form} onSubmit={handleSubmit}>
        <label className={styles.field}>
          Name
          <input
            className={styles.input}
            value={name}
            onChange={(event) => setName(event.target.value)}
            disabled={isSaving}
          />
        </label>
        {error && <ErrorMessage message={error} onRetry={() => onSave(trimmed)} />}
        {isSaved && <p className={styles.hint}>Name saved.</p>}
        <div>
          <Button type="submit" disabled={!canSave}>
            {isSaving ? 'Saving…' : 'Save name'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
