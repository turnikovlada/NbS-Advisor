import type { District, Intervention } from '@/features/interventions';
import { airAgent, floodAgent, greeneryAgent, heatAgent } from './agents';
import { AGENT_WEIGHTS } from './constants';
import type { AgentId, AgentResult, Prioritization } from './types';

const AGENTS: Record<AgentId, (intervention: Intervention, district: District) => AgentResult> = {
  heat: heatAgent,
  flood: floodAgent,
  air: airAgent,
  greenery: greeneryAgent,
};

/**
 * Coordinator: asks every agent, then combines their scores with AGENT_WEIGHTS.
 * Pure function, so the ranking is predictable and easy to explain.
 */
export function prioritize(intervention: Intervention, district: District): Prioritization {
  const verdicts = (Object.keys(AGENTS) as AgentId[]).map((agent) => ({
    agent,
    weight: AGENT_WEIGHTS[agent],
    ...AGENTS[agent](intervention, district),
  }));
  const score = Math.round(
    verdicts.reduce((sum, verdict) => sum + verdict.score * verdict.weight, 0),
  );
  return { score, verdicts };
}
