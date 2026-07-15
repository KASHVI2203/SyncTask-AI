import { create } from 'zustand';
import { apiClient } from '../api/client';
import { deleteItem, getItem, setItem } from '../storage/secureStorage';
import type { AuthUser } from '../types/task';

interface AuthStore {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  restore: () => Promise<AuthUser | null>;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isLoading: true,

  login: async (email, password) => {
    const { data } = await apiClient.post('/auth/login', { email, password });
    await setItem('accessToken', data.accessToken);
    await setItem('refreshToken', data.refreshToken);
    await setItem('authUser', JSON.stringify(data.user));
    set({ user: data.user });
    return data.user;
  },

  logout: async () => {
    await apiClient.post('/auth/logout').catch(() => {});
    await deleteItem('accessToken');
    await deleteItem('refreshToken');
    await deleteItem('authUser');
    set({ user: null });
  },

  restore: async () => {
    const raw = await getItem('authUser');
    const user = raw ? (JSON.parse(raw) as AuthUser) : null;
    set({ user, isLoading: false });
    return user;
  },
}));
