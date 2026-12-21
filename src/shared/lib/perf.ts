import type { ProfilerOnRenderCallback } from 'react';

/**
 * Measurement hooks for Assignment 2. Active only in the profiling build
 * (`npm run build:profile`, VITE_PROFILE=true); in a normal build every call is a no-op
 * and the bundler removes it.
 */
export const PROFILING = import.meta.env.VITE_PROFILE === 'true';

type CommitRecord = {
  id: string;
  phase: string;
  actualDuration: number;
  baseDuration: number;
  commitTime: number;
};

type PerfStore = {
  commits: CommitRecord[];
  renders: Record<string, number>;
};

declare global {
  interface Window {
    __PERF__?: PerfStore;
  }
}

function store(): PerfStore {
  window.__PERF__ ??= { commits: [], renders: {} };
  return window.__PERF__;
}

export const recordCommit: ProfilerOnRenderCallback = (
  id,
  phase,
  actualDuration,
  baseDuration,
  _startTime,
  commitTime,
) => {
  if (!PROFILING) return;
  store().commits.push({ id, phase, actualDuration, baseDuration, commitTime });
};

/** Counts how many times a component function ran (call it in the component body). */
export function countRender(name: string): void {
  if (!PROFILING) return;
  const renders = store().renders;
  renders[name] = (renders[name] ?? 0) + 1;
}
