import type { InterventionPriority, InterventionStatus, NbsType } from './types';

// Ordered lists drive selects, filters and charts, so the order is the same everywhere
export const INTERVENTION_STATUSES: InterventionStatus[] = ['proposed', 'under_review', 'approved'];
export const INTERVENTION_PRIORITIES: InterventionPriority[] = ['high', 'medium', 'low'];
export const NBS_TYPES: NbsType[] = [
  'tree_planting',
  'green_roof',
  'pocket_park',
  'rain_garden',
  'bioswale',
  'permeable_pavement',
];

export const STATUS_LABELS: Record<InterventionStatus, string> = {
  proposed: 'Proposed',
  under_review: 'Under evaluation',
  approved: 'Approved',
};

export const PRIORITY_LABELS: Record<InterventionPriority, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export const NBS_TYPE_LABELS: Record<NbsType, string> = {
  tree_planting: 'Tree planting',
  green_roof: 'Green roof',
  pocket_park: 'Pocket park',
  rain_garden: 'Rain garden',
  bioswale: 'Bioswale',
  permeable_pavement: 'Permeable pavement',
};
