import { Link } from 'react-router-dom';
import { Card } from '@/shared/ui';

/** Shown instead of 0% and empty charts when there are no interventions yet. */
export function DashboardEmpty() {
  return (
    <Card>
      <p>No interventions yet, so there is nothing to count.</p>
      <Link to="/interventions">Propose an intervention</Link>
    </Card>
  );
}
