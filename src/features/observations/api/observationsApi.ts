import { httpClient } from '@/shared/api/httpClient';
import type { Observation } from '../model/types';

export const observationsApi = {
  /** All 5,000 records at once: the table filters and sorts on the client. */
  getAll: (): Promise<Observation[]> => httpClient.get<Observation[]>('/observations'),
};
