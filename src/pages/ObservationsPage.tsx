import { PerfProfiler } from '@/shared/ui';
import { ObservationExplorerContainer } from '@/features/observations';

export function ObservationsPage() {
  return (
    <div className="stack">
      <h1>Urban data</h1>
      <PerfProfiler id="ObservationsPage">
        <ObservationExplorerContainer />
      </PerfProfiler>
    </div>
  );
}
