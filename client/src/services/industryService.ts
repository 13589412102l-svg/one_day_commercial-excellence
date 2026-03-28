import api from './api';
import { Industry, ApiResponse } from '../types';

export const industryService = {
  async getAll(): Promise<ApiResponse<Industry[]>> {
    const response = await api.get<ApiResponse<Industry[]>>('/industries');
    return response.data;
  }
};
