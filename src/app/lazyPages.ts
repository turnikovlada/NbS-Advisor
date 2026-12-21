import { lazy, type ComponentType } from 'react';

/**
 * Route-level code splitting (Assignment 2, Task 3). Every page is its own chunk, loaded
 * the first time its route opens. `preload()` starts the download earlier, when the user
 * points at the menu link, so the chunk is usually ready by the click.
 *
 * LoginPage is NOT lazy on purpose: it is the first screen and only ~1.5 kB. Making it lazy
 * added a second round trip before the form appeared (Lighthouse LCP 379 → 673 ms).
 */
function lazyPage<T extends Record<string, ComponentType>>(
  load: () => Promise<T>,
  exportName: keyof T,
) {
  const Component = lazy(() => load().then((module) => ({ default: module[exportName] })));
  return Object.assign(Component, { preload: () => void load() });
}

export const DashboardPage = lazyPage(() => import('@/pages/DashboardPage'), 'DashboardPage');
export const InterventionsPage = lazyPage(
  () => import('@/pages/InterventionsPage'),
  'InterventionsPage',
);
export const PrioritizationPage = lazyPage(
  () => import('@/pages/PrioritizationPage'),
  'PrioritizationPage',
);
export const ObservationsPage = lazyPage(
  () => import('@/pages/ObservationsPage'),
  'ObservationsPage',
);
export const NotificationsPage = lazyPage(
  () => import('@/pages/NotificationsPage'),
  'NotificationsPage',
);
export const ProfilePage = lazyPage(() => import('@/pages/ProfilePage'), 'ProfilePage');
export const SettingsPage = lazyPage(() => import('@/pages/SettingsPage'), 'SettingsPage');
