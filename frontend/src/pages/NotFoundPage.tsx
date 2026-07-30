import { Link } from 'react-router-dom';
import { Button } from '@/components/common';
import '@/assets/styles/components.css';

export default function NotFoundPage() {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', minHeight: '100vh', gap: 16, textAlign: 'center', padding: 24,
    }}>
      <div style={{ fontSize: 72, fontWeight: 800, color: 'var(--color-border)' }}>404</div>
      <h1 style={{ fontSize: 24, fontWeight: 700 }}>Page not found</h1>
      <p style={{ color: 'var(--color-text-secondary)', maxWidth: 320 }}>
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/dashboard">
        <Button>Go to Dashboard</Button>
      </Link>
    </div>
  );
}
