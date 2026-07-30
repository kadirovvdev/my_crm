import { Outlet, Navigate } from 'react-router-dom';
import { useAppSelector } from '@/store/hooks';
import styles from './AuthLayout.module.css';

export default function AuthLayout() {
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  return (
    <div className={styles.root}>
      <div className={styles.left}>
        <div className={styles.brand}>
          <div className={styles.logo}>
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="10" fill="#4f46e5" />
              <path d="M8 16C8 11.582 11.582 8 16 8s8 3.582 8 8-3.582 8-8 8" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="16" cy="16" r="3" fill="#fff" />
            </svg>
          </div>
          <span className={styles.brandName}>CRM SaaS</span>
        </div>

        <div className={styles.hero}>
          <h1 className={styles.heroTitle}>Your deals,<br />beautifully organized.</h1>
          <p className={styles.heroSub}>
            Close more deals, track every contact, and grow revenue — all from one powerful platform.
          </p>
        </div>

        <div className={styles.features}>
          {[
            { icon: '⚡', text: 'Lightning-fast pipeline management' },
            { icon: '🔒', text: 'Enterprise-grade security & roles' },
            { icon: '📊', text: 'Real-time analytics & reporting' },
          ].map((f) => (
            <div key={f.text} className={styles.feature}>
              <span className={styles.featureIcon}>{f.icon}</span>
              <span>{f.text}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.right}>
        <Outlet />
      </div>
    </div>
  );
}
