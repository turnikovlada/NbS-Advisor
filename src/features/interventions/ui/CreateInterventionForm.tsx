import { useState, type FormEvent } from 'react';
import { Button } from '@/shared/ui';
import {
  INTERVENTION_PRIORITIES,
  NBS_TYPE_LABELS,
  NBS_TYPES,
  PRIORITY_LABELS,
} from '../model/constants';
import type { District, InterventionPriority, NbsType, NewInterventionInput } from '../model/types';
import styles from './Board.module.css';

type CreateInterventionFormProps = {
  districts: District[];
  isSaving: boolean;
  onCreate: (input: NewInterventionInput) => Promise<boolean>;
};

const EMPTY_FORM = {
  title: '',
  type: 'tree_planting' as NbsType,
  priority: 'medium' as InterventionPriority,
  cost: '',
  dueDate: '',
};

/** "+ Propose intervention" at the bottom of the Proposed column; opens a small form in place. */
export function CreateInterventionForm({
  districts,
  isSaving,
  onCreate,
}: CreateInterventionFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [districtId, setDistrictId] = useState<number | null>(null);

  // Until the user picks a district, use the first one
  const selectedDistrictId = districtId ?? districts[0]?.id ?? null;
  const cost = Number(form.cost);
  const canSubmit =
    form.title.trim() !== '' &&
    form.dueDate !== '' &&
    form.cost !== '' &&
    cost >= 0 &&
    selectedDistrictId !== null &&
    !isSaving;

  const close = () => {
    setForm(EMPTY_FORM);
    setIsOpen(false);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit || selectedDistrictId === null) return;

    const created = await onCreate({
      title: form.title.trim(),
      description: '',
      type: form.type,
      priority: form.priority,
      cost,
      dueDate: form.dueDate,
      districtId: selectedDistrictId,
    });
    if (created) close();
  };

  if (!isOpen) {
    return (
      <button type="button" className={styles.addButton} onClick={() => setIsOpen(true)}>
        + Propose intervention
      </button>
    );
  }

  return (
    <form className={styles.addForm} onSubmit={handleSubmit}>
      <label className={styles.field}>
        Title
        <input
          className={styles.control}
          value={form.title}
          onChange={(event) => setForm({ ...form, title: event.target.value })}
          autoFocus
          required
        />
      </label>
      <label className={styles.field}>
        Type
        <select
          className={styles.control}
          value={form.type}
          onChange={(event) => setForm({ ...form, type: event.target.value as NbsType })}
        >
          {NBS_TYPES.map((type) => (
            <option key={type} value={type}>
              {NBS_TYPE_LABELS[type]}
            </option>
          ))}
        </select>
      </label>
      <label className={styles.field}>
        District
        <select
          className={styles.control}
          value={selectedDistrictId ?? ''}
          onChange={(event) => setDistrictId(Number(event.target.value))}
        >
          {districts.map((district) => (
            <option key={district.id} value={district.id}>
              {district.name}
            </option>
          ))}
        </select>
      </label>
      <div className={styles.fieldRow}>
        <label className={styles.field}>
          Priority
          <select
            className={styles.control}
            value={form.priority}
            onChange={(event) =>
              setForm({ ...form, priority: event.target.value as InterventionPriority })
            }
          >
            {INTERVENTION_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {PRIORITY_LABELS[priority]}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          Cost, mln ₸
          <input
            className={styles.control}
            type="number"
            min={0}
            value={form.cost}
            onChange={(event) => setForm({ ...form, cost: event.target.value })}
            required
          />
        </label>
      </div>
      <label className={styles.field}>
        Decision by
        <input
          className={styles.control}
          type="date"
          value={form.dueDate}
          onChange={(event) => setForm({ ...form, dueDate: event.target.value })}
          required
        />
      </label>
      <div className={styles.formActions}>
        <Button type="submit" disabled={!canSubmit}>
          {isSaving ? 'Saving…' : 'Propose intervention'}
        </Button>
        <Button variant="secondary" onClick={close} disabled={isSaving}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
