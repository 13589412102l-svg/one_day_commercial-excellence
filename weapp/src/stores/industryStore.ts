import { create } from 'zustand';
import type { Industry } from '../types';
import { industryService } from '../services/api';

interface IndustryState {
  industries: Industry[];
  loading: boolean;
  fetchIndustries: () => Promise<void>;
}

export const useIndustryStore = create<IndustryState>((set) => ({
  industries: [],
  loading: false,

  fetchIndustries: async () => {
    if (this.industries.length > 0) return;
    set({ loading: true });
    try {
      const res = await industryService.getAll();
      set({ industries: res.data, loading: false });
    } catch (error) {
      set({ loading: false });
      console.error('Failed to fetch industries:', error);
    }
  },
}));