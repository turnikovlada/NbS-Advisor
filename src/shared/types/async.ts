/** Lifecycle of any async operation. Same shape in every slice (README, "Architecture rules", rule 6). */
export type AsyncStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

/** Base fields every async slice state includes. */
export type AsyncState = {
  status: AsyncStatus;
  error: string | null;
};

/** Normalized error thrown by httpClient. */
export type ApiError = {
  message: string;
  status: number | null;
};
