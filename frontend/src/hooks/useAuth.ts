'use client';

import { create } from 'zustand';
import { User } from '@/types';
import { authApi } from '@/lib/api';

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  setAuth: (user: User, token: string) => void;
  clearAuth: () => void;
  fetchMe: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: typeof window !== 'undefined' ? localStorage.getItem('agenthub_token') : null,
  loading: true,

  setAuth: (user, token) => {
    localStorage.setItem('agenthub_token', token);
    set({ user, token, loading: false });
  },

  clearAuth: () => {
    localStorage.removeItem('agenthub_token');
    set({ user: null, token: null, loading: false });
  },

  fetchMe: async () => {
    const token = localStorage.getItem('agenthub_token');
    if (!token) {
      set({ loading: false });
      return;
    }
    try {
      const { data } = await authApi.me();
      set({ user: data.user, token, loading: false });
    } catch {
      localStorage.removeItem('agenthub_token');
      set({ user: null, token: null, loading: false });
    }
  },
}));

export const useAuth = () => useAuthStore();
