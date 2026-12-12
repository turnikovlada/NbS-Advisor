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
          {
            // Lazy route: Recharts is big, so the dashboard is loaded as a separate chunk
            index: true,
            lazy: () =>
              import('@/pages/DashboardPage').then((module) => ({
                Component: module.DashboardPage,
              })),
          },
          { path: 'interventions', element: <InterventionsPage /> },
          { path: 'prioritization', element: <PrioritizationPage /> },
          { path: 'notifications', element: <NotificationsPage /> },
          { path: 'profile', element: <ProfilePage /> },
          { path: 'settings', element: <SettingsPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
