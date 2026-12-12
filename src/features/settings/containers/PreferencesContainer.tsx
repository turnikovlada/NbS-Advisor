import { ErrorMessage, Spinner } from '@/shared/ui';
import { useSaveSettings } from '../hooks/useSaveSettings';
import { useSettings } from '../hooks/useSettings';
import { PreferencesForm } from '../ui/PreferencesForm';

export function PreferencesContainer() {
  const { settings, status, error, reload } = useSettings();
  const { save, status: saveStatus, error: saveError } = useSaveSettings();

  if (status === 'idle' || status === 'loading') return <Spinner label="Loading preferences…" />;
  if (status === 'failed' || settings === null) {
    return <ErrorMessage message={error ?? 'Could not load settings'} onRetry={reload} />;
  }

  return (
    <PreferencesForm
      settings={settings}
      isSaving={saveStatus === 'loading'}
      isSaved={saveStatus === 'succeeded'}
      error={saveError}
      onSave={save}
    />
  );
}
