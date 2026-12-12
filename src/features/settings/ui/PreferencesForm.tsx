import { useState, type FormEvent } from 'react';
import { Button, Card, ErrorMessage } from '@/shared/ui';
import formStyles from '@/shared/ui/Form.module.css';
import type { Language, SettingsChanges, UserSettings } from '../model/types';

type PreferencesFormProps = {
  settings: UserSettings;
  isSaving: boolean;
  isSaved: boolean;
  error: string | null;
  onSave: (changes: SettingsChanges) => void;
};

export function PreferencesForm({
  settings,
  isSaving,
  isSaved,
  error,
  onSave,
}: PreferencesFormProps) {
  const [language, setLanguage] = useState<Language>(settings.language);
  const [emailNotifications, setEmailNotifications] = useState(settings.emailNotifications);

  const hasChanges =
    language !== settings.language || emailNotifications !== settings.emailNotifications;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSave({ language, emailNotifications });
  };

  return (
    <Card title="Account preferences">
      <form className={formStyles.form} onSubmit={handleSubmit}>
        <label className={formStyles.field}>
          Language for emails
          <select
            className={formStyles.input}
            value={language}
            onChange={(event) => setLanguage(event.target.value as Language)}
            disabled={isSaving}
          >
            <option value="en">English</option>
            <option value="ru">Russian</option>
          </select>
        </label>
        <label className={formStyles.checkbox}>
          <input
            type="checkbox"
            checked={emailNotifications}
            onChange={(event) => setEmailNotifications(event.target.checked)}
            disabled={isSaving}
          />
          Send me notifications by email
        </label>
        {error && (
          <ErrorMessage message={error} onRetry={() => onSave({ language, emailNotifications })} />
        )}
        {isSaved && !hasChanges && <p className={formStyles.hint}>Preferences saved.</p>}
        <div>
          <Button type="submit" disabled={!hasChanges || isSaving}>
            {isSaving ? 'Saving…' : 'Save preferences'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
