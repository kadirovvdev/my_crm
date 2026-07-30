import { useLocation } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import styles from './TopBar.module.css';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/contacts': 'Contacts',
  '/companies': 'Companies',
  '/deals': 'Deals',
  '/tasks': 'Tasks',
  '/profile': 'My Profile',
};

export default function TopBar() {
  const { pathname } = useLocation();
  const user = useAppSelector((s) => s.auth.user);
  const title = PAGE_TITLES[pathname] ?? 'CRM';

  return (
    <header className={styles.bar}>
      <div className={styles.title}>{title}</div>
      <div className={styles.actions}>
        <button className={styles.iconBtn} aria-label="Notifications">
          <Bell size={18} />
        </button>
        <div className={styles.userBadge}>
          <span className={styles.greeting}>
            {user?.full_name?.split(' ')[0] ?? 'User'}
          </span>
          <span className={`${styles.roleBadge} ${styles[user?.role ?? 'sales']}`}>
            {user?.role}
          </span>
        </div>
      </div>
    </header>
  );
}
