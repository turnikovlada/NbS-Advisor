import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '@/app/store';
// Dashboard has no slice of its own: data comes from the PUBLIC APIs of other features
import {
  INTERVENTION_STATUSES,
  isInterventionOverdue,
  selectInterventions,
  STATUS_LABELS,
} from '@/features/interventions';
import { selectAverageScoreByDistrict } from '@/features/prioritization';
import type { ChartDatum, InterventionStats } from './types';

const selectToday = (_state: RootState, today: string) => today;

export const selectInterventionStats = createSelector(
  [selectInterventions, selectToday],
  (interventions, today): InterventionStats => {
    const approved = interventions.filter((item) => item.status === 'approved').length;
    return {
      total: interventions.length,
      approved,
      underReview: interventions.filter((item) => item.status === 'under_review').length,
      overdue: interventions.filter((item) => isInterventionOverdue(item, today)).length,
      approvedPercent:
        interventions.length === 0 ? 0 : Math.round((approved / interventions.length) * 100),
    };
  },
);

export const selectInterventionsByStatus = createSelector(
  [selectInterventions],
  (interventions): ChartDatum[] =>
    INTERVENTION_STATUSES.map((status) => ({
      key: status,
      label: STATUS_LABELS[status],
      value: interventions.filter((item) => item.status === status).length,
    })),
);

/** Average priority score (0–100) of the interventions in each district. */
export const selectScoreByDistrict = createSelector(
  [selectAverageScoreByDistrict],
  (averages): ChartDatum[] =>
    averages.map(({ districtName, average }) => ({
      key: districtName,
      label: districtName.replace(' district', ''),
      value: average,
    })),
);
