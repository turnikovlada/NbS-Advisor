import { Profiler, type ReactNode } from 'react';
import { PROFILING, recordCommit } from '@/shared/lib/perf';

/** Wraps a subtree in React's <Profiler> only in the profiling build. */
export function PerfProfiler({ id, children }: { id: string; children: ReactNode }) {
  if (!PROFILING) return <>{children}</>;
  return (
    <Profiler id={id} onRender={recordCommit}>
      {children}
    </Profiler>
  );
}
