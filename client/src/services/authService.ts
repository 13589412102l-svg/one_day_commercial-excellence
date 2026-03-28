import api from './api';
import { User, LoginRequest, RegisterRequest, ApiResponse } from '../types';

export const authService = {
  async login(data: LoginRequest): Promise<{ token: string; user: User }> {
    const response = await api.post<{ token: string; user: User; message: string }>('/auth/login', data);
    return response.data;
  },

  async register(data: RegisterRequest): Promise<{ token: string; user: User }> {
    const response = await api.post<{ token: string; user: User; message: string }>('/auth/register', data);
    return response.data;
  },

  async getMe(): Promise<ApiResponse<User>> {
    const response = await api.get<ApiResponse<User>>('/auth/me');
    return response.data;
  },

  async updateProfile(data: { avatar?: string; bio?: string }): Promise<{ message: string }> {
    const response = await api.put<{ message: string }>('/auth/profile', data);
    return response.data;
  }
};
