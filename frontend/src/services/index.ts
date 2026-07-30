import api from './api';
import type {
  LoginRequest, TokenResponse, User,
  Contact, PaginatedResponse, Company,
  Deal, PipelineStage, Task, DashboardData
} from '@/types';

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authService = {
  login: (data: LoginRequest) =>
    api.post<TokenResponse>('/auth/login', data).then((r) => r.data),
  register: (data: { email: string; password: string; full_name: string; role?: string }) =>
    api.post<TokenResponse>('/auth/register', data).then((r) => r.data),
  getMe: () => api.get<User>('/auth/me').then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
};

// ── Dashboard ─────────────────────────────────────────────────────────────────
export const dashboardService = {
  get: () => api.get<DashboardData>('/dashboard/').then((r) => r.data),
};

// ── Contacts ──────────────────────────────────────────────────────────────────
export const contactService = {
  list: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<Contact>>('/contacts/', { params }).then((r) => r.data),
  get: (id: number) => api.get<Contact>(`/contacts/${id}`).then((r) => r.data),
  create: (data: Partial<Contact>) =>
    api.post<Contact>('/contacts/', data).then((r) => r.data),
  update: (id: number, data: Partial<Contact>) =>
    api.put<Contact>(`/contacts/${id}`, data).then((r) => r.data),
  delete: (id: number) => api.delete(`/contacts/${id}`),
};

// ── Companies ─────────────────────────────────────────────────────────────────
export const companyService = {
  list: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<Company>>('/companies/', { params }).then((r) => r.data),
  get: (id: number) => api.get<Company>(`/companies/${id}`).then((r) => r.data),
  create: (data: Partial<Company>) =>
    api.post<Company>('/companies/', data).then((r) => r.data),
  update: (id: number, data: Partial<Company>) =>
    api.put<Company>(`/companies/${id}`, data).then((r) => r.data),
  delete: (id: number) => api.delete(`/companies/${id}`),
};

// ── Deals ─────────────────────────────────────────────────────────────────────
export const dealService = {
  list: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<Deal>>('/deals/', { params }).then((r) => r.data),
  get: (id: number) => api.get<Deal>(`/deals/${id}`).then((r) => r.data),
  create: (data: Partial<Deal>) =>
    api.post<Deal>('/deals/', data).then((r) => r.data),
  update: (id: number, data: Partial<Deal>) =>
    api.put<Deal>(`/deals/${id}`, data).then((r) => r.data),
  delete: (id: number) => api.delete(`/deals/${id}`),
  getStages: () =>
    api.get<PipelineStage[]>('/deals/stages').then((r) => r.data),
};

// ── Tasks ─────────────────────────────────────────────────────────────────────
export const taskService = {
  list: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<Task>>('/tasks/', { params }).then((r) => r.data),
  myTasks: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<Task>>('/tasks/my-tasks', { params }).then((r) => r.data),
  get: (id: number) => api.get<Task>(`/tasks/${id}`).then((r) => r.data),
  create: (data: Partial<Task>) =>
    api.post<Task>('/tasks/', data).then((r) => r.data),
  update: (id: number, data: Partial<Task>) =>
    api.put<Task>(`/tasks/${id}`, data).then((r) => r.data),
  delete: (id: number) => api.delete(`/tasks/${id}`),
};

// ── Users ─────────────────────────────────────────────────────────────────────
export const userService = {
  list: (params?: Record<string, unknown>) =>
    api.get<User[]>('/users/', { params }).then((r) => r.data),
  get: (id: number) => api.get<User>(`/users/${id}`).then((r) => r.data),
  create: (data: Partial<User> & { password: string }) =>
    api.post<User>('/users/', data).then((r) => r.data),
  update: (id: number, data: Partial<User>) =>
    api.put<User>(`/users/${id}`, data).then((r) => r.data),
  updateMe: (data: Partial<User>) =>
    api.put<User>('/users/me', data).then((r) => r.data),
  changePassword: (data: { current_password: string; new_password: string }) =>
    api.put('/users/me/password', data).then((r) => r.data),
};
