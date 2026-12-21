import { NEED_RANGES } from './constants';
import type { Observation } from './types';

/** Need 0–100 for one reading. Pure: the same reading always gives the same score. */
export function computeNeed(observation: Observation): number {
  if (observation.quality === 'missing') return 0;
  const range = NEED_RANGES[observation.source];
  const share = (observation.value - range.min) / (range.max - range.min);
  const clamped = Math.min(1, Math.max(0, share));
  return Math.round((range.invert ? 1 - clamped : clamped) * 100);
}

export function needLevel(need: number): 'high' | 'medium' | 'low' {
  if (need >= 70) return 'high';
  if (need >= 40) return 'medium';
  return 'low';
}

export function formatRecordedAt(iso: string): string {
  return new Date(iso).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}
