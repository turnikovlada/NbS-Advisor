import { Suspense } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { UserMenuContainer } from '@/features/auth';
import { NotificationBadgeContainer } from '@/features/notifications';
import { Spinner } from '@/shared/ui';
import {
  DashboardPage,
  InterventionsPage,
  NotificationsPage,
  ObservationsPage,
  PrioritizationPage,
  ProfilePage,
  SettingsPage,
} from '@/app/lazyPages';
import styles from './AppLayout.module.css';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', preload: DashboardPage.preload },
  { to: '/interventions', label: 'Interventions', preload: InterventionsPage.preload },
  { to: '/prioritization', label: 'Prioritization', preload: PrioritizationPage.preload },
  { to: '/observations', label: 'Urban data', preload: ObservationsPage.preload },
  { to: '/notifications', label: 'Notifications', preload: NotificationsPage.preload },
  { to: '/profile', label: 'Profile', preload: ProfilePage.preload },
  { to: '/settings', label: 'Settings', preload: SettingsPage.preload },
];

function linkClass({ isActive }: { isActive: boolean }): string {
  return isActive ? `${styles.link} ${styles.active}` : styles.link;
}

/** App shell: sidebar navigation + header + routed page content. */
export function AppLayout() {
  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>NbS Advisor</div>
        <nav className={styles.nav} aria-label="Main">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={linkClass}
              // start downloading the page chunk before the click
              onMouseEnter={item.preload}
              onFocus={item.preload}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className={styles.main}>
        <header className={styles.header}>
          <NotificationBadgeContainer />
          <UserMenuContainer />
        </header>
        <main className={styles.content}>
          <Suspense fallback={<Spinner label="Loading page…" />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
