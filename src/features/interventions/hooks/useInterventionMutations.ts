import { useAppDispatch, useAppSelector } from '@/app/hooks';
import {
  createIntervention,
  deleteIntervention,
  updateInterventionStatus,
} from '../model/interventionsThunks';
import {
  selectInterventionMutationError,
  selectInterventionMutationStatus,
} from '../model/selectors';
import type { NewInterventionInput, InterventionStatus } from '../model/types';

/** create / change status / delete, plus one shared "saving" state for all of them. */
export function useInterventionMutations() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectInterventionMutationStatus);
  const error = useAppSelector(selectInterventionMutationError);

  // Returns true on success, so the form knows when to clear its fields
  const create = async (input: NewInterventionInput): Promise<boolean> => {
    const result = await dispatch(createIntervention(input));
    return createIntervention.fulfilled.match(result);
  };

  const changeStatus = (id: number, newStatus: InterventionStatus) => {
    void dispatch(updateInterventionStatus({ id, status: newStatus }));
  };

  const remove = (id: number) => {
    void dispatch(deleteIntervention(id));
  };

  return { create, changeStatus, remove, status, error };
}
