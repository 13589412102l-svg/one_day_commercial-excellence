import api from './api';
import { AISolution, ApiResponse } from '../types';

export const aiService = {
  async generateSolution(painpointId: number): Promise<{ solution: AISolution; message: string }> {
    const response = await api.post<{ solution: AISolution; message: string }>(
      `/painpoints/${painpointId}/solution/generate`
    );
    return response.data;
  },

  async getSolution(painpointId: number): Promise<ApiResponse<AISolution>> {
    const response = await api.get<ApiResponse<AISolution>>(`/painpoints/${painpointId}/solution`);
    return response.data;
  }
};
