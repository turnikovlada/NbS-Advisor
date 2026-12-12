import { httpClient } from '@/shared/api/httpClient';
import type { District, Intervention } from '../model/types';

export const interventionsApi = {
  getInterventions: (): Promise<Intervention[]> =>
    httpClient.get<Intervention[]>('/interventions?_sort=createdAt&_order=desc'),

  getDistricts: (): Promise<District[]> => httpClient.get<District[]>('/districts'),

  createIntervention: (data: Omit<Intervention, 'id'>): Promise<Intervention> =>
    httpClient.post<Intervention>('/interventions', data),

  updateIntervention: (
    id: number,
    changes: Partial<Omit<Intervention, 'id'>>,
  ): Promise<Intervention> => httpClient.patch<Intervention>(`/interventions/${id}`, changes),

  deleteIntervention: (id: number): Promise<void> =>
    httpClient.delete<void>(`/interventions/${id}`),
};
