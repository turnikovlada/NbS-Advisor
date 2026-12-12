export type Notification = {
  // number = stored in the API; string = created on the client (thunk requestId), not saved to the API
  id: number | string;
  userId: number;
  message: string;
  read: boolean;
  createdAt: string;
};
