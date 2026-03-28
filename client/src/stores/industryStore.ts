import { create } from 'zustand';
import { Industry } from '../types';
import { industryService } from '../services/industryService';

interface IndustryState {
  industries: Industry[];
  isLoading: boolean;
  fetchIndustries: () => Promise<void>;
}

export const useIndustryStore = create<IndustryState>((set, get) => ({
  industries: [],
  isLoading: false,

  fetchIndustries: async () => {
    if (get().industries.length > 0) return;

    set({ isLoading: true });
    try {
      const { data } = await industryService.getAll();
      set({ industries: data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
    }
  }
}));
