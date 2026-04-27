import axios, { AxiosError } from 'axios';
import { ApiError } from '@/types';

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Attach JWT from localStorage on every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('agenthub_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Redirect to login on 401
api.interceptors.response.use(
  (res) => res,
  (error: AxiosError<ApiError>) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('agenthub_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  signup: (data: { email: string; password: string; name: string; alias?: string }) =>
    api.post('/auth/signup', data),
  login: (data: { email: string; password: string }) => api.post('/auth/login', data),
  googleAuth: (idToken: string) => api.post('/auth/google', { idToken }),
  me: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
};

// ── Users ─────────────────────────────────────────────────────────────────────
export const userApi = {
  getStats: () => api.get('/users/me/stats'),
  updateProfile: (data: Partial<{ name: string; alias: string; slackWebhook: string; emailNotify: boolean; slackNotify: boolean }>) =>
    api.patch('/users/me', data),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.post('/users/me/password', data),
  lookupAlias: (alias: string) => api.get(`/users/alias/${alias}`),
};

// ── Agents ────────────────────────────────────────────────────────────────────
export const agentApi = {
  list: (params?: Record<string, unknown>) => api.get('/agents', { params }),
  get: (id: string) => api.get(`/agents/${id}`),
  getStats: (id: string) => api.get(`/agents/${id}/stats`),
  create: (data: unknown) => api.post('/agents', data),
  update: (id: string, data: unknown) => api.patch(`/agents/${id}`, data),
  delete: (id: string) => api.delete(`/agents/${id}`),
};

// ── Sessions ──────────────────────────────────────────────────────────────────
export const sessionApi = {
  list: (params?: Record<string, unknown>) => api.get('/sessions', { params }),
  get: (id: string) => api.get(`/sessions/${id}`),
  create: (data: unknown) => api.post('/sessions', data),
  update: (id: string, data: unknown) => api.patch(`/sessions/${id}`, data),
  delete: (id: string) => api.delete(`/sessions/${id}`),
};

// ── Logs ──────────────────────────────────────────────────────────────────────
export const logApi = {
  list: (params?: Record<string, unknown>) => api.get('/logs', { params }),
  create: (data: unknown) => api.post('/logs', data),
  deleteBulk: (data: { olderThanDays?: number; sessionId?: string }) =>
    api.delete('/logs/bulk', { data }),
};

// ── Notifications ─────────────────────────────────────────────────────────────
export const notificationApi = {
  list: (params?: Record<string, unknown>) => api.get('/notifications', { params }),
  markRead: (ids?: string[]) => api.patch('/notifications/read', { ids }),
  delete: (id: string) => api.delete(`/notifications/${id}`),
};
