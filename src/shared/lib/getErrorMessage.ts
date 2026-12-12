import { isApiError } from '@/shared/api/httpClient';

/** Turns any thrown value into a string for `rejectWithValue`. */
export function getErrorMessage(error: unknown): string {
  if (isApiError(error)) return error.message;
  if (error instanceof Error) return error.message;
  return 'Unknown error';
}
