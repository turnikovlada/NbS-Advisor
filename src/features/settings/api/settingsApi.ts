import { httpClient } from '@/shared/api/httpClient';
import type { SettingsChanges, UserSettings } from '../model/types';

export const settingsApi = {
  getByUser: (userId: number): Promise<UserSettings[]> =>
    httpClient.get<UserSettings[]>(`/settings?userId=${userId}`),

  update: (id: number, changes: SettingsChanges): Promise<UserSettings> =>
    httpClient.patch<UserSettings>(`/settings/${id}`, changes),
};
