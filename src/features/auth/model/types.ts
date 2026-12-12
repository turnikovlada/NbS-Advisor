export type User = {
  id: number;
  name: string;
  email: string;
  role: string;
};

/** What we keep in localStorage between page reloads. */
export type Session = {
  user: User;
  token: string;
};
