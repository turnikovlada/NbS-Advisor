// Public API of the prioritization feature. No reducer: agents and the coordinator are pure
// functions, and the ranking is derived from the interventions store with selectors.
export { prioritize } from './model/coordinator';
export { airAgent, floodAgent, greeneryAgent, heatAgent } from './model/agents';
export { selectAverageScoreByDistrict, selectRankedInterventions } from './model/selectors';
export type { AgentResult, RankedIntervention } from './model/types';

export { PrioritizationContainer } from './containers/PrioritizationContainer';
