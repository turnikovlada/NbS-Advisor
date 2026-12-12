import { ErrorMessage, Spinner } from '@/shared/ui';
import { useDashboardData } from '../hooks/useDashboardData';
import { CompletionHero } from '../ui/CompletionHero';
import { DashboardEmpty } from '../ui/DashboardEmpty';
import { HorizontalBarChart } from '../ui/HorizontalBarChart';
import { StatTile } from '../ui/StatTile';
import styles from '../ui/Dashboard.module.css';

export function DashboardContainer() {
  const { status, error, reload, stats, byStatus, byDistrict } = useDashboardData();

  if (status === 'idle' || status === 'loading') return <Spinner label="Loading statistics…" />;
  if (status === 'failed') {
    return <ErrorMessage message={error ?? 'Could not load interventions'} onRetry={reload} />;
  }
  if (stats.total === 0) return <DashboardEmpty />;

  return (
    <div className="stack">
      <div className={styles.summary}>
        <CompletionHero
          percent={stats.approvedPercent}
          approved={stats.approved}
          total={stats.total}
        />
        <StatTile label="All interventions" value={stats.total} />
        <StatTile label="Under evaluation" value={stats.underReview} />
        <StatTile label="Overdue decisions" value={stats.overdue} isAlert={stats.overdue > 0} />
      </div>
      <div className={styles.charts}>
        <HorizontalBarChart
          title="Interventions by status"
          data={byStatus}
          valueLabel="Interventions"
        />
        <HorizontalBarChart
          title="Average priority by district"
          data={byDistrict}
          valueLabel="Average score"
        />
      </div>
    </div>
  );
}
