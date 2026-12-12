import { Card } from '@/shared/ui';
import formStyles from '@/shared/ui/Form.module.css';
import styles from './Settings.module.css';

type DevToolsCardProps = {
  isErrorSimulated: boolean;
  onToggle: (value: boolean) => void;
};

export function DevToolsCard({ isErrorSimulated, onToggle }: DevToolsCardProps) {
  return (
    <Card title="Developer tools">
      <label className={formStyles.checkbox}>
        <input
          type="checkbox"
          checked={isErrorSimulated}
          onChange={(event) => onToggle(event.target.checked)}
        />
        Simulate API errors
      </label>
      <p className={styles.note}>
        Every request fails while this is on. Reload the page to see the error states.
      </p>
    </Card>
  );
}
