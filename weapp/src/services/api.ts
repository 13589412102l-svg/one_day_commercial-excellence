import Taro from '@tarojs/taro';
import type { LoginParams, RegisterParams, ApiResponse, PaginatedResponse, PainPoint, Comment, Industry, AISolution } from '../types';

// 基础请求配置
const BASE_URL = 'http://localhost:3000/api';

const request = async <T = any>(
  url: string,
  options: Taro.request.Option = {}
): Promise<T> => {
  const token = Taro.getStorageSync('token');

  const defaultOptions: Taro.request.Option = {
    url: `${BASE_URL}${url}`,
    header: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    timeout: 30000,
    ...options,
  };

  const response = await Taro.request(defaultOptions);

  if (response.statusCode === 401) {
    Taro.removeStorageSync('token');
    Taro.reLaunch({ url: '/pages/login/index' });
    throw new Error('Unauthorized');
  }

  if (response.statusCode >= 400) {
    throw new Error(response.data?.message || 'Request failed');
  }

  return response.data;
};

// 认证服务
export const authService = {
  async login(data: LoginParams): Promise<ApiResponse<{ token: string; user: any }>> {
    return request('/auth/login', { method: 'POST', data });
  },

  async register(data: RegisterParams): Promise<ApiResponse<{ token: string; user: any }>> {
    return request('/auth/register', { method: 'POST', data });
  },

  async getCurrentUser(): Promise<ApiResponse<any>> {
    return request('/auth/me');
  },

  getToken(): string | null {
    return Taro.getStorageSync('token');
  },

  setToken(token: string): void {
    Taro.setStorageSync('token', token);
  },

  removeToken(): void {
    Taro.removeStorageSync('token');
  },

  logout(): void {
    this.removeToken();
    Taro.reLaunch({ url: '/pages/login/index' });
  },
};

// 痛点服务
export const painpointService = {
  async getAll(params?: {
    page?: number;
    pageSize?: number;
    industry_id?: number;
    keyword?: string;
    sort?: 'latest' | 'hot';
  }): Promise<PaginatedResponse<PainPoint>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', String(params.page));
    if (params?.pageSize) queryParams.append('pageSize', String(params.pageSize));
    if (params?.industry_id) queryParams.append('industry_id', String(params.industry_id));
    if (params?.keyword) queryParams.append('keyword', params.keyword);
    if (params?.sort) queryParams.append('sort', params.sort);

    return request(`/painpoints?${queryParams.toString()}`);
  },

  async getById(id: number): Promise<ApiResponse<PainPoint>> {
    return request(`/painpoints/${id}`);
  },

  async create(data: {
    title: string;
    description: string;
    industry_id: number;
  }): Promise<ApiResponse<PainPoint>> {
    return request('/painpoints', { method: 'POST', data });
  },

  async update(id: number, data: {
    title?: string;
    description?: string;
    industry_id?: number;
  }): Promise<ApiResponse<PainPoint>> {
    return request(`/painpoints/${id}`, { method: 'PUT', data });
  },

  async delete(id: number): Promise<ApiResponse> {
    return request(`/painpoints/${id}`, { method: 'DELETE' });
  },

  async like(id: number): Promise<ApiResponse> {
    return request(`/painpoints/${id}/like`, { method: 'POST' });
  },

  async favorite(id: number): Promise<ApiResponse> {
    return request(`/painpoints/${id}/favorite`, { method: 'POST' });
  },

  async getUserPainpoints(userId: number): Promise<PaginatedResponse<PainPoint>> {
    return request(`/painpoints?user_id=${userId}`);
  },

  async getUserFavorites(userId: number): Promise<PaginatedResponse<PainPoint>> {
    return request(`/painpoints?favorites=1&user_id=${userId}`);
  },
};

// 评论服务
export const commentService = {
  async getByPainpointId(painpointId: number): Promise<ApiResponse<Comment[]>> {
    return request(`/painpoints/${painpointId}/comments`);
  },

  async create(painpointId: number, data: {
    content: string;
    parent_id?: number;
    reply_to?: string;
  }): Promise<ApiResponse<Comment>> {
    return request(`/painpoints/${painpointId}/comments`, { method: 'POST', data });
  },

  async delete(id: number): Promise<ApiResponse> {
    return request(`/comments/${id}`, { method: 'DELETE' });
  },
};

// 行业服务
export const industryService = {
  async getAll(): Promise<ApiResponse<Industry[]>> {
    return request('/industries');
  },
};

// AI服务
export const aiService = {
  async generateSolution(painpointId: number): Promise<ApiResponse<AISolution>> {
    return request(`/painpoints/${painpointId}/solution/generate`, { method: 'POST' });
  },

  async getSolution(painpointId: number): Promise<ApiResponse<AISolution>> {
    return request(`/painpoints/${painpointId}/solution`);
  },
};