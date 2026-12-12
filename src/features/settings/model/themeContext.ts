import { createContext } from 'react';

export type Theme = 'light' | 'dark';

export type ThemeContextValue = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

// Second approach to global state (next to Redux): React Context.
// The theme is pure UI state, changes rarely and has no async logic — Context is enough here.
export const ThemeContext = createContext<ThemeContextValue | null>(null);
