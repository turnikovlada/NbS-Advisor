import { NBS_TYPE_LABELS, type District, type Intervention } from '@/features/interventions';
import {
  AQI_RANGE,
  CITIZEN_REPORTS_MAX,
  EFFECTIVENESS,
  GREEN_COVER_TARGET,
  HEAT_RANGE,
} from './constants';
import type { AgentResult } from './types';

// Each agent is a PURE function: same (intervention, district) → same result.
// An agent looks at one modality of urban data and asks two questions:
// how big is the problem in this district (need, 0–1) and how well does this NbS type
// address it (effectiveness, 0–1). Score = need × effectiveness × 100.

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function normalize(value: number, range: { min: number; max: number }): number {
  return clamp01((value - range.min) / (range.max - range.min));
}

function effectWord(effectiveness: number): string {
  if (effectiveness >= 0.8) return 'strongly';
  if (effectiveness >= 0.5) return 'moderately';
  return 'slightly';
}

function toScore(need: number, effectiveness: number): number {
  return Math.round(need * effectiveness * 100);
}

/** Sensor data: summer heat index. */
export function heatAgent(intervention: Intervention, district: District): AgentResult {
  const need = normalize(district.heatIndex, HEAT_RANGE);
  const effectiveness = EFFECTIVENESS.heat[intervention.type];
  return {
    score: toScore(need, effectiveness),
    reason: `Heat index ${district.heatIndex} °C. ${NBS_TYPE_LABELS[intervention.type]} ${effectWord(effectiveness)} reduces heat.`,
  };
}

/** Drainage model: flood risk 0–1. */
export function floodAgent(intervention: Intervention, district: District): AgentResult {
  const need = clamp01(district.floodRisk);
  const effectiveness = EFFECTIVENESS.flood[intervention.type];
  return {
    score: toScore(need, effectiveness),
    reason: `Flood risk ${Math.round(district.floodRisk * 100)}%. ${NBS_TYPE_LABELS[intervention.type]} ${effectWord(effectiveness)} absorbs stormwater.`,
  };
}

/** Air quality stations: AQI. */
export function airAgent(intervention: Intervention, district: District): AgentResult {
  const need = normalize(district.airQualityIndex, AQI_RANGE);
  const effectiveness = EFFECTIVENESS.air[intervention.type];
  return {
    score: toScore(need, effectiveness),
    reason: `AQI ${district.airQualityIndex}. ${NBS_TYPE_LABELS[intervention.type]} ${effectWord(effectiveness)} filters the air.`,
  };
}

/** Satellite NDVI green cover + citizen reports. */
export function greeneryAgent(intervention: Intervention, district: District): AgentResult {
  const deficit = clamp01((GREEN_COVER_TARGET - district.greenCoverPct) / GREEN_COVER_TARGET);
  const demand = clamp01(district.citizenReports / CITIZEN_REPORTS_MAX);
  const need = 0.8 * deficit + 0.2 * demand;
  const effectiveness = EFFECTIVENESS.greenery[intervention.type];
  return {
    score: toScore(need, effectiveness),
    reason: `Green cover ${district.greenCoverPct}%, ${district.citizenReports} citizen reports. ${NBS_TYPE_LABELS[intervention.type]} ${effectWord(effectiveness)} adds green space.`,
  };
}
