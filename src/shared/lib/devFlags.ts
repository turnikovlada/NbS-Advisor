// Dev-only switch used in the defense demo to force every API call to fail.
const SIMULATE_ERROR_KEY = 'dev:simulateApiError';

export function isApiErrorSimulated(): boolean {
  try {
    return localStorage.getItem(SIMULATE_ERROR_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setApiErrorSimulated(value: boolean): void {
  try {
    localStorage.setItem(SIMULATE_ERROR_KEY, String(value));
  } catch {
    // storage unavailable (private mode) — ignore
  }
}
