import type { ApiError } from '@/shared/types/async';
import { isApiErrorSimulated } from '@/shared/lib/devFlags';

const BASE_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

function createApiError(message: string, status: number | null): ApiError {
  return { message, status };
}

/** Type guard so thunks can turn any caught value into a readable message. */
export function isApiError(value: unknown): value is ApiError {
  return typeof value === 'object' && value !== null && 'message' in value && 'status' in value;
}

async function request<T>(method: HttpMethod, path: string, body?: unknown): Promise<T> {
  if (import.meta.env.DEV && isApiErrorSimulated()) {
    throw createApiError('Simulated API error (dev mode)', 500);
  }

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw createApiError('Network error: is the mock server running (npm run mock)?', null);
  }

  if (!response.ok) {
    throw createApiError(
      `Request failed: ${response.status} ${response.statusText}`,
      response.status,
    );
  }

  // DELETE in json-server returns an empty object; keep the generic contract anyway
  return (await response.json()) as T;
}

/** The single place in the app that talks HTTP. Feature api/ files use only this. */
export const httpClient = {
  get: <T>(path: string): Promise<T> => request<T>('GET', path),
  post: <T>(path: string, body: unknown): Promise<T> => request<T>('POST', path, body),
  patch: <T>(path: string, body: unknown): Promise<T> => request<T>('PATCH', path, body),
  delete: <T>(path: string): Promise<T> => request<T>('DELETE', path),
};
