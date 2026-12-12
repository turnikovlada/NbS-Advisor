import { ErrorMessage, Spinner } from '@/shared/ui';
import { usePrioritization } from '../hooks/usePrioritization';
import { AGENT_LABELS, AGENT_WEIGHTS } from '../model/constants';
import type { AgentId } from '../model/types';
import { RankingList } from '../ui/RankingList';

// "Weights: Heat agent 30%, Flood agent 30%, ..." — built from the real constants
const WEIGHTS_TEXT =
  'Weights: ' +
  (Object.keys(AGENT_WEIGHTS) as AgentId[])
    .map((agent) => `${AGENT_LABELS[agent]} ${Math.round(AGENT_WEIGHTS[agent] * 100)}%`)
    .join(', ') +
  '.';

export function PrioritizationContainer() {
  const { status, error, ranked, reload } = usePrioritization();

  if (status === 'idle' || status === 'loading') return <Spinner label="Ranking interventions…" />;
  if (status === 'failed') {
    return <ErrorMessage message={error ?? 'Could not load interventions'} onRetry={reload} />;
  }
  return <RankingList items={ranked} weightsText={WEIGHTS_TEXT} />;
}
