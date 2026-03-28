import { create } from 'zustand';
import Taro from '@tarojs/taro';
import type { User } from '../types';
import { authService } from '../services/api';

interface AuthState {
  user: User | null;
  isLoggedIn: boolean;
  loading: boolean;
  setUser: (user: User | null) => void;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoggedIn: false,
  loading: false,

  setUser: (user) => set({ user, isLoggedIn: !!user }),

  login: async (username, password) => {
    set({ loading: true });
    try {
      const res = await authService.login({ username, password });
      authService.setToken(res.data.token);
      set({ user: res.data.user, isLoggedIn: true, loading: false });
      Taro.showToast({ title: '登录成功', icon: 'success' });
    } catch (error: any) {
      set({ loading: false });
      Taro.showToast({ title: error.message || '登录失败', icon: 'none' });
      throw error;
    }
  },

  register: async (username, email, password) => {
    set({ loading: true });
    try {
      const res = await authService.register({ username, email, password });
      authService.setToken(res.data.token);
      set({ user: res.data.user, isLoggedIn: true, loading: false });
      Taro.showToast({ title: '注册成功', icon: 'success' });
    } catch (error: any) {
      set({ loading: false });
      Taro.showToast({ title: error.message || '注册失败', icon: 'none' });
      throw error;
    }
  },

  logout: () => {
    authService.logout();
    set({ user: null, isLoggedIn: false });
  },

  checkAuth: async () => {
    const token = authService.getToken();
    if (!token) {
      set({ isLoggedIn: false, user: null });
      return;
    }

    set({ loading: true });
    try {
      const res = await authService.getCurrentUser();
      set({ user: res.data, isLoggedIn: true, loading: false });
    } catch (error) {
      authService.removeToken();
      set({ user: null, isLoggedIn: false, loading: false });
    }
  },
}));