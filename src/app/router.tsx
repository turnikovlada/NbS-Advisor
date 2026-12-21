import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '@/app/layout/AppLayout';
import { RequireAuth } from '@/features/auth';
import { LoginPage } from '@/pages/LoginPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import {
  DashboardPage,
  InterventionsPage,
  NotificationsPage,
  ObservationsPage,
  PrioritizationPage,
  ProfilePage,
  SettingsPage,
} from './lazyPages';

// Optimized version: pages are React.lazy chunks. The <Suspense> for pages inside the app
// shell is in AppLayout, so the sidebar and header stay on screen while a chunk loads.
export const router = createBrowserRouter([
  // The entry screen stays in the main bundle (see lazyPages.ts)
  { path: '/login', element: <LoginPage /> },
  {
    // Everything below requires a logged-in user
    element: <RequireAuth />,
    children: [
      {
        path: '/',
        element: <AppLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'interventions', element: <InterventionsPage /> },
          { path: 'prioritization', element: <PrioritizationPage /> },
          { path: 'observations', element: <ObservationsPage /> },
          { path: 'notifications', element: <NotificationsPage /> },
          { path: 'profile', element: <ProfilePage /> },
          { path: 'settings', element: <SettingsPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
