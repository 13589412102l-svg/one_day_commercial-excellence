import api from './api';
import { PainPoint, CreatePainPointRequest, PaginatedResponse, ApiResponse } from '../types';

interface GetPainPointsParams {
  page?: number;
  pageSize?: number;
  industry_id?: number;
  status?: string;
  keyword?: string;
  sort?: 'latest' | 'hot';
}

export const painpointService = {
  async getAll(params: GetPainPointsParams = {}): Promise<PaginatedResponse<PainPoint>> {
    const response = await api.get<PaginatedResponse<PainPoint>>('/painpoints', { params });
    return response.data;
  },

  async getById(id: number): Promise<ApiResponse<PainPoint>> {
    const response = await api.get<ApiResponse<PainPoint>>(`/painpoints/${id}`);
    return response.data;
  },

  async create(data: CreatePainPointRequest): Promise<{ id: number; message: string }> {
    const response = await api.post<{ id: number; message: string }>('/painpoints', data);
    return response.data;
  },

  async update(id: number, data: Partial<CreatePainPointRequest & { status: string }>): Promise<{ message: string }> {
    const response = await api.put<{ message: string }>(`/painpoints/${id}`, data);
    return response.data;
  },

  async delete(id: number): Promise<{ message: string }> {
    const response = await api.delete<{ message: string }>(`/painpoints/${id}`);
    return response.data;
  },

  async toggleLike(id: number): Promise<{ liked: boolean; message: string }> {
    const response = await api.post<{ liked: boolean; message: string }>(`/painpoints/${id}/like`);
    return response.data;
  },

  async toggleFavorite(id: number): Promise<{ favorited: boolean; message: string }> {
    const response = await api.post<{ favorited: boolean; message: string }>(`/painpoints/${id}/favorite`);
    return response.data;
  }
};
