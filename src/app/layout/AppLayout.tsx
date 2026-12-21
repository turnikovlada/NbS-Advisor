import { NavLink, Outlet } from 'react-router-dom';
import { UserMenuContainer } from '@/features/auth';
import { NotificationBadgeContainer } from '@/features/notifications';
import styles from './AppLayout.module.css';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard' },
  { to: '/interventions', label: 'Interventions' },
  { to: '/prioritization', label: 'Prioritization' },
  { to: '/observations', label: 'Urban data' },
  { to: '/notifications', label: 'Notifications' },
  { to: '/profile', label: 'Profile' },
  { to: '/settings', label: 'Settings' },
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
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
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
          <Outlet />
        </main>
      </div>
    </div>
  );
}
