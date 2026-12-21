import { memo } from 'react';
import type { District } from '@/features/interventions';
import { OBSERVATION_SOURCES, SOURCE_LABELS } from '../model/constants';
import type { ObservationFilters } from '../model/types';
import styles from './Observations.module.css';

type ObservationToolbarProps = {
  filters: ObservationFilters;
  districts: District[];
  onChange: (patch: Partial<ObservationFilters>) => void;
};

export const ObservationToolbar = memo(function ObservationToolbar({
  filters,
  districts,
  onChange,
}: ObservationToolbarProps) {
  return (
    <>
      <label className={styles.field}>
        Search
        <input
          className={`${styles.control} ${styles.search}`}
          type="search"
          placeholder="Station, district, source…"
          value={filters.query}
          onChange={(event) => onChange({ query: event.target.value })}
        />
      </label>
      <label className={styles.field}>
        Source
        <select
          className={styles.control}
          value={filters.source}
          onChange={(event) =>
            onChange({ source: event.target.value as ObservationFilters['source'] })
          }
        >
          <option value="all">All sources</option>
          {OBSERVATION_SOURCES.map((source) => (
            <option key={source} value={source}>
              {SOURCE_LABELS[source]}
            </option>
          ))}
        </select>
      </label>
      <label className={styles.field}>
        District
        <select
          className={styles.control}
          value={filters.districtId}
          onChange={(event) =>
            onChange({
              districtId: event.target.value === 'all' ? 'all' : Number(event.target.value),
            })
          }
        >
          <option value="all">All districts</option>
          {districts.map((district) => (
            <option key={district.id} value={district.id}>
              {district.name}
            </option>
          ))}
        </select>
      </label>
    </>
  );
});
