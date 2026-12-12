import type { Intervention } from './types';

/** An intervention is overdue when it is not approved and its decision date is before today. */
export function isInterventionOverdue(intervention: Intervention, today: string): boolean {
  // Both dates are 'YYYY-MM-DD', so string comparison is date comparison
  return intervention.status !== 'approved' && intervention.dueDate < today;
}
