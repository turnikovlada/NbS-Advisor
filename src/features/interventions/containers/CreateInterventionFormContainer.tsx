import { useAppSelector } from '@/app/hooks';
import { useInterventionMutations } from '../hooks/useInterventionMutations';
import { useInterventions } from '../hooks/useInterventions';
import { selectDistricts } from '../model/selectors';
import { CreateInterventionForm } from '../ui/CreateInterventionForm';

export function CreateInterventionFormContainer() {
  const { status } = useInterventions(); // districts arrive together with interventions
  const districts = useAppSelector(selectDistricts);
  const { create, status: mutationStatus } = useInterventionMutations();

  // Nothing to choose from until districts are loaded; the list shows the spinner / error
  if (status !== 'succeeded') return null;

  return (
    <CreateInterventionForm
      districts={districts}
      isSaving={mutationStatus === 'loading'}
      onCreate={create}
    />
  );
}
