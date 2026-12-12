import { DevToolsContainer, PreferencesContainer, ThemeSwitchContainer } from '@/features/settings';

export function SettingsPage() {
  return (
    <div className="stack">
      <h1>Settings</h1>
      <ThemeSwitchContainer />
      <PreferencesContainer />
      <DevToolsContainer />
    </div>
  );
}
