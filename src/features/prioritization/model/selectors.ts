import { createSelector } from '@reduxjs/toolkit';
// No slice of its own: everything is derived from the interventions feature's PUBLIC API
import { selectDistricts, selectInterventions } from '@/features/interventions';
import { prioritize } from './coordinator';
import type { RankedIntervention } from './types';

/** Every intervention with its total score and agent explanations, best first. */
export const selectRankedInterventions = createSelector(
  [selectInterventions, selectDistricts],
  (interventions, districts): RankedIntervention[] => {
    const districtById = new Map(districts.map((district) => [district.id, district]));
    return interventions
      .flatMap((intervention) => {
        const district = districtById.get(intervention.districtId);
        if (!district) return []; // data not loaded yet or a broken reference
        return [
          { intervention, districtName: district.name, ...prioritize(intervention, district) },
        ];
      })
      .sort((a, b) => b.score - a.score);
  },
);

/** Average total score per district, for the dashboard. */
export const selectAverageScoreByDistrict = createSelector(
  [selectRankedInterventions],
  (ranked) => {
    const totals = new Map<string, { sum: number; count: number }>();
    for (const item of ranked) {
      const entry = totals.get(item.districtName) ?? { sum: 0, count: 0 };
      totals.set(item.districtName, { sum: entry.sum + item.score, count: entry.count + 1 });
    }
    return [...totals.entries()]
      .map(([districtName, { sum, count }]) => ({ districtName, average: Math.round(sum / count) }))
      .sort((a, b) => b.average - a.average);
  },
);
