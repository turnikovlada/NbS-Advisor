import type { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { store } from '@/app/store';
import { ThemeProvider } from '@/features/settings';

type AppProvidersProps = {
  children: ReactNode;
};

/** All global providers in one place: Redux (business data) + ThemeContext (UI preference). */
export function AppProviders({ children }: AppProvidersProps) {
  return (
    <Provider store={store}>
      <ThemeProvider>{children}</ThemeProvider>
    </Provider>
  );
}
