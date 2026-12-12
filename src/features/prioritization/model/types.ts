import type { Intervention } from '@/features/interventions';

export type AgentId = 'heat' | 'flood' | 'air' | 'greenery';

/** What one agent says about one intervention in one district. */
export type AgentResult = {
  score: number; // 0–100
  reason: string;
};

export type AgentVerdict = AgentResult & {
  agent: AgentId;
  weight: number; // 0–1, from AGENT_WEIGHTS
};

/** Coordinator output: the weighted total plus every agent's explanation. */
export type Prioritization = {
  score: number; // 0–100
  verdicts: AgentVerdict[];
};

export type RankedIntervention = Prioritization & {
  intervention: Intervention;
  districtName: string;
};
