// Public API of the settings feature. Other code imports only from '@/features/settings'.
export { settingsReducer } from './model/settingsSlice';
export type { UserSettings } from './model/types';
export type { Theme } from './model/themeContext';
export { useTheme } from './hooks/useTheme';

export { DevToolsContainer } from './containers/DevToolsContainer';
export { PreferencesContainer } from './containers/PreferencesContainer';
export { ThemeProvider } from './containers/ThemeProvider';
export { ThemeSwitchContainer } from './containers/ThemeSwitchContainer';
