// ── Auth ──────────────────────────────────────────────────────────────────────
export interface User {
  id: number;
  email: string;
  full_name: string;
  role: 'admin' | 'manager' | 'sales' | 'viewer';
  is_active: boolean;
  is_superuser: boolean;
  phone?: string;
  department?: string;
  avatar_url?: string;
  created_at: string;
  updated_at?: string;
  last_login?: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: User;
}

// ── Contacts ──────────────────────────────────────────────────────────────────
export interface Contact {
  id: number;
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  mobile?: string;
  title?: string;
  department?: string;
  status: string;
  source?: string;
  notes?: string;
  avatar_url?: string;
  linkedin_url?: string;
  website?: string;
  address_city?: string;
  address_country?: string;
  tags?: string;
  is_active: boolean;
  company_id?: number;
  owner_id?: number;
  company?: { id: number; name: string };
  owner?: { id: number; full_name: string; email: string };
  created_at: string;
  updated_at?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

// ── Companies ─────────────────────────────────────────────────────────────────
export interface Company {
  id: number;
  name: string;
  domain?: string;
  industry?: string;
  size?: string;
  annual_revenue?: number;
  phone?: string;
  website?: string;
  email?: string;
  description?: string;
  logo_url?: string;
  status: string;
  address_city?: string;
  address_country?: string;
  tags?: string;
  is_active: boolean;
  owner_id?: number;
  owner?: { id: number; full_name: string; email: string };
  contact_count?: number;
  deal_count?: number;
  created_at: string;
  updated_at?: string;
}

// ── Deals ─────────────────────────────────────────────────────────────────────
export interface PipelineStage {
  id: number;
  name: string;
  order: number;
  color: string;
  is_active: boolean;
}

export interface Deal {
  id: number;
  title: string;
  value: number;
  currency: string;
  probability: number;
  status: 'open' | 'won' | 'lost';
  priority: 'low' | 'medium' | 'high';
  expected_close_date?: string;
  actual_close_date?: string;
  description?: string;
  lost_reason?: string;
  tags?: string;
  is_active: boolean;
  stage_id?: number;
  contact_id?: number;
  company_id?: number;
  owner_id?: number;
  stage?: PipelineStage;
  contact?: { id: number; first_name: string; last_name: string; email?: string };
  company?: { id: number; name: string };
  owner?: { id: number; full_name: string; email: string };
  created_at: string;
  updated_at?: string;
}

// ── Tasks ─────────────────────────────────────────────────────────────────────
export interface Task {
  id: number;
  title: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  type: 'task' | 'call' | 'email' | 'meeting' | 'follow_up';
  due_date?: string;
  completed_at?: string;
  notes?: string;
  is_active: boolean;
  assignee_id?: number;
  contact_id?: number;
  deal_id?: number;
  company_id?: number;
  assignee?: { id: number; full_name: string; email: string };
  contact?: { id: number; first_name: string; last_name: string };
  deal?: { id: number; title: string };
  created_at: string;
  updated_at?: string;
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
export interface DashboardStats {
  total_contacts: number;
  new_contacts_this_month: number;
  total_companies: number;
  total_deals: number;
  open_deals: number;
  won_deals: number;
  lost_deals: number;
  total_pipeline_value: number;
  won_revenue_this_month: number;
  tasks_pending: number;
  tasks_due_today: number;
  tasks_overdue: number;
}

export interface DealByStage {
  stage_name: string;
  stage_color: string;
  deal_count: number;
  total_value: number;
}

export interface RevenueDataPoint {
  month: string;
  revenue: number;
  deals_won: number;
}

export interface RecentActivity {
  id: number;
  type: string;
  title: string;
  description?: string;
  created_at: string;
  user_name?: string;
}

export interface TopDeal {
  id: number;
  title: string;
  value: number;
  currency: string;
  status: string;
  stage_name?: string;
  contact_name?: string;
}

export interface DashboardData {
  stats: DashboardStats;
  deals_by_stage: DealByStage[];
  revenue_trend: RevenueDataPoint[];
  recent_activities: RecentActivity[];
  top_deals: TopDeal[];
}

// ── API ───────────────────────────────────────────────────────────────────────
export interface ApiError {
  detail: string;
  errors?: { field: string; message: string }[];
}
