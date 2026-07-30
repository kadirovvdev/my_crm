import { useEffect, useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { Users, Building2, TrendingUp, CheckSquare, DollarSign, Trophy, AlertCircle } from 'lucide-react';
import { dashboardService } from '@/services';
import type { DashboardData } from '@/types';
import { formatCurrency, formatRelativeTime } from '@/utils';
import { Spinner } from '@/components/common';
import '@/assets/styles/components.css';
import styles from './DashboardPage.module.css';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService.get()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
      <Spinner size={36} />
    </div>
  );

  if (!data) return <div>Failed to load dashboard.</div>;

  const { stats, deals_by_stage, revenue_trend, recent_activities, top_deals } = data;

  const statCards = [
    { label: 'Total Contacts', value: stats.total_contacts, sub: `+${stats.new_contacts_this_month} this month`, icon: Users, color: '#4f46e5', bg: '#ede9fe' },
    { label: 'Companies', value: stats.total_companies, sub: 'Active accounts', icon: Building2, color: '#0891b2', bg: '#cffafe' },
    { label: 'Open Deals', value: stats.open_deals, sub: formatCurrency(stats.total_pipeline_value) + ' pipeline', icon: TrendingUp, color: '#059669', bg: '#d1fae5' },
    { label: 'Revenue (MTD)', value: formatCurrency(stats.won_revenue_this_month), sub: `${stats.won_deals} deals won`, icon: DollarSign, color: '#d97706', bg: '#fef3c7' },
    { label: 'Tasks Pending', value: stats.tasks_pending, sub: `${stats.tasks_overdue} overdue`, icon: CheckSquare, color: '#dc2626', bg: '#fee2e2' },
    { label: 'Won Deals', value: stats.won_deals, sub: `${stats.lost_deals} lost`, icon: Trophy, color: '#7c3aed', bg: '#ede9fe' },
  ];

  const activityTypeIcon: Record<string, string> = {
    contact_created: '👤',
    contact_updated: '✏️',
    company_created: '🏢',
    deal_created: '💼',
    deal_status_changed: '🔄',
    company_updated: '🏢',
  };

  return (
    <div className={styles.page}>
      {/* Stat cards */}
      <div className={styles.statsGrid}>
        {statCards.map((s) => (
          <div key={s.label} className="stat-card" style={{ position: 'relative', overflow: 'hidden' }}>
            <div className="stat-icon" style={{ background: s.bg, color: s.color }}>
              <s.icon size={20} />
            </div>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{typeof s.value === 'number' ? s.value.toLocaleString() : s.value}</div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className={styles.chartsRow}>
        {/* Revenue trend */}
        <div className="card" style={{ flex: 2 }}>
          <h3 className={styles.chartTitle}>Revenue Trend (6 months)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={revenue_trend} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: number) => [formatCurrency(v), 'Revenue']} />
              <Area type="monotone" dataKey="revenue" stroke="#4f46e5" strokeWidth={2} fill="url(#rev)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Deals by stage */}
        <div className="card" style={{ flex: 1 }}>
          <h3 className={styles.chartTitle}>Pipeline by Stage</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={deals_by_stage} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="stage_name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v: number) => [v, 'Deals']} />
              <Bar dataKey="deal_count" fill="#4f46e5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom row */}
      <div className={styles.bottomRow}>
        {/* Recent activity */}
        <div className="card" style={{ flex: 1 }}>
          <h3 className={styles.chartTitle}>Recent Activity</h3>
          <div className={styles.activityList}>
            {recent_activities.length === 0 && (
              <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>No activity yet.</p>
            )}
            {recent_activities.map((a) => (
              <div key={a.id} className={styles.activityItem}>
                <span className={styles.activityIcon}>{activityTypeIcon[a.type] ?? '📌'}</span>
                <div className={styles.activityBody}>
                  <span className={styles.activityTitle}>{a.title}</span>
                  <span className={styles.activityMeta}>
                    {a.user_name && <>{a.user_name} · </>}{formatRelativeTime(a.created_at)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top deals */}
        <div className="card" style={{ flex: 1 }}>
          <h3 className={styles.chartTitle}>Top Open Deals</h3>
          {top_deals.length === 0 && (
            <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>No open deals.</p>
          )}
          <div className={styles.dealList}>
            {top_deals.map((d) => (
              <div key={d.id} className={styles.dealItem}>
                <div className={styles.dealInfo}>
                  <span className={styles.dealTitle}>{d.title}</span>
                  {d.contact_name && <span className={styles.dealMeta}>{d.contact_name}{d.stage_name ? ` · ${d.stage_name}` : ''}</span>}
                </div>
                <span className={styles.dealValue}>{formatCurrency(d.value, d.currency)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Alerts */}
      {(stats.tasks_overdue > 0 || stats.tasks_due_today > 0) && (
        <div className={styles.alertBar}>
          <AlertCircle size={16} />
          <span>
            {stats.tasks_overdue > 0 && <strong>{stats.tasks_overdue} overdue tasks. </strong>}
            {stats.tasks_due_today > 0 && <>{stats.tasks_due_today} tasks due today.</>}
          </span>
        </div>
      )}
    </div>
  );
}
