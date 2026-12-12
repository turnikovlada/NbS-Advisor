import { useTheme } from '../hooks/useTheme';
import { ThemeSwitch } from '../ui/ThemeSwitch';

export function ThemeSwitchContainer() {
  const { theme, setTheme } = useTheme();
  return <ThemeSwitch theme={theme} onChange={setTheme} />;
}
