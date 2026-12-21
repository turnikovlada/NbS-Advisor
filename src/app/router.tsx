import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '@/app/layout/AppLayout';
import { RequireAuth } from '@/features/auth';
import { LoginPage } from '@/pages/LoginPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { NotificationsPage } from '@/pages/NotificationsPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { SettingsPage } from '@/pages/SettingsPage';
import { InterventionsPage } from '@/pages/InterventionsPage';
import { PrioritizationPage } from '@/pages/PrioritizationPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { ObservationsPage } from '@/pages/ObservationsPage';

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    // Everything below requires a logged-in user
    element: <RequireAuth />,
    children: [
      {
        path: '/',
        element: <AppLayout />,
        children: [
          // Initial version (Assignment 2 baseline): every page is imported eagerly,
          // so Recharts and all features are in the first bundle.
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
