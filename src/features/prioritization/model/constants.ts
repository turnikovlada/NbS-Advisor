import type { NbsType } from '@/features/interventions';
import type { AgentId } from './types';

/** How much each agent counts in the total. The weights sum to 1. */
export const AGENT_WEIGHTS: Record<AgentId, number> = {
  heat: 0.3,
  flood: 0.3,
  air: 0.2,
  greenery: 0.2,
};

export const AGENT_LABELS: Record<AgentId, string> = {
  heat: 'Heat agent',
  flood: 'Flood agent',
  air: 'Air quality agent',
  greenery: 'Greenery agent',
};

/**
 * How strongly each NbS type addresses each problem (0–1). Simplified from typical
 * NbS effectiveness: trees cool and filter air, rain gardens and swales manage stormwater.
 */
export const EFFECTIVENESS: Record<AgentId, Record<NbsType, number>> = {
  heat: {
    tree_planting: 1,
    pocket_park: 0.8,
    green_roof: 0.7,
    rain_garden: 0.3,
    bioswale: 0.3,
    permeable_pavement: 0.2,
  },
  flood: {
    rain_garden: 1,
    bioswale: 1,
    permeable_pavement: 0.9,
    green_roof: 0.6,
    pocket_park: 0.4,
    tree_planting: 0.3,
  },
  air: {
    tree_planting: 1,
    pocket_park: 0.7,
    green_roof: 0.5,
    bioswale: 0.3,
    rain_garden: 0.2,
    permeable_pavement: 0.1,
  },
  greenery: {
    pocket_park: 1,
    tree_planting: 0.9,
    green_roof: 0.8,
    rain_garden: 0.5,
    bioswale: 0.5,
    permeable_pavement: 0.2,
  },
};

// Ranges used to turn raw district data into a 0–1 "need" value
export const HEAT_RANGE = { min: 28, max: 38 }; // °C
export const AQI_RANGE = { min: 50, max: 150 };
export const GREEN_COVER_TARGET = 30; // %, below this the district lacks greenery
export const CITIZEN_REPORTS_MAX = 60;
