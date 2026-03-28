import api from './api';
import { Comment, CreateCommentRequest, ApiResponse } from '../types';

export const commentService = {
  async getByPainpointId(painpointId: number): Promise<ApiResponse<Comment[]>> {
    const response = await api.get<ApiResponse<Comment[]>>(`/painpoints/${painpointId}/comments`);
    return response.data;
  },

  async create(painpointId: number, data: CreateCommentRequest): Promise<{ id: number; message: string }> {
    const response = await api.post<{ id: number; message: string }>(`/painpoints/${painpointId}/comments`, data);
    return response.data;
  },

  async delete(painpointId: number, commentId: number): Promise<{ message: string }> {
    const response = await api.delete<{ message: string }>(`/painpoints/${painpointId}/comments/${commentId}`);
    return response.data;
  },

  async toggleLike(painpointId: number, commentId: number): Promise<{ liked: boolean; message: string }> {
    const response = await api.post<{ liked: boolean; message: string }>(
      `/painpoints/${painpointId}/comments/${commentId}/like`
    );
    return response.data;
  }
};
