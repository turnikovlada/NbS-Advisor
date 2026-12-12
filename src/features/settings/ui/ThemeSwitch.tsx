import { Card } from '@/shared/ui';
import type { Theme } from '../model/themeContext';
import styles from './Settings.module.css';

type ThemeSwitchProps = {
  theme: Theme;
  onChange: (theme: Theme) => void;
};

const OPTIONS: { value: Theme; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export function ThemeSwitch({ theme, onChange }: ThemeSwitchProps) {
  return (
    <Card title="Appearance">
      <div className={styles.segmented} role="radiogroup" aria-label="Theme">
        {OPTIONS.map((option) => (
          <label
            key={option.value}
            className={
              theme === option.value ? `${styles.segment} ${styles.selected}` : styles.segment
            }
          >
            <input
              type="radio"
              name="theme"
              value={option.value}
              checked={theme === option.value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
      <p className={styles.note}>Saved on this device only.</p>
    </Card>
  );
}
