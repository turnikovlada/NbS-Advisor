import { httpClient } from '@/shared/api/httpClient';
import type { User } from '../model/types';

export const authApi = {
  /** json-server has no auth: "login" = find a user by email. */
  findUsersByEmail: (email: string): Promise<User[]> =>
    httpClient.get<User[]>(`/users?email=${encodeURIComponent(email)}`),

  updateUser: (id: number, changes: Partial<Omit<User, 'id'>>): Promise<User> =>
    httpClient.patch<User>(`/users/${id}`, changes),
};
