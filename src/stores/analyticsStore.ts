import { create } from 'zustand';
import { InstitutionKPIs, FarmerKPIs, Recommendation, DashboardStats } from '@/types';
import { analyticsService } from '@/services/analyticsService';

interface AnalyticsState {
  // Data
  institutionKPIs: InstitutionKPIs | null;
  farmerKPIs: FarmerKPIs | null;
  dashboardStats: DashboardStats | null;
  recommendations: Recommendation[];
  harvestTimeline: { month: string; harvested: number; planned: number }[];
  yieldDistribution: { range: string; count: number }[];
  alertDistribution: { name: string; value: number; color: string }[];

  // UI State
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchDashboardStats: () => Promise<void>;
  fetchInstitutionKPIs: () => Promise<void>;
  fetchFarmerKPIs: (farmerId?: string) => Promise<void>;
  fetchRecommendations: (farmerId?: string) => Promise<void>;
  fetchRecommendationById: (id: string) => Promise<Recommendation>;
  fetchHarvestTimeline: () => Promise<void>;
  fetchYieldDistribution: () => Promise<void>;
  fetchAlertDistribution: () => Promise<void>;
  fetchAllChartData: () => Promise<void>;
  clearError: () => void;
}

export const useAnalyticsStore = create<AnalyticsState>((set) => ({
  // Initial state
  institutionKPIs: null,
  farmerKPIs: null,
  dashboardStats: null,
  recommendations: [],
  harvestTimeline: [],
  yieldDistribution: [],
  alertDistribution: [],
  isLoading: false,
  error: null,

  // Actions
  fetchDashboardStats: async () => {
    set({ isLoading: true, error: null });
    try {
      const stats = await analyticsService.getDashboardStats();
      set({ dashboardStats: stats, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch dashboard stats',
        isLoading: false,
      });
    }
  },

  fetchInstitutionKPIs: async () => {
    set({ isLoading: true, error: null });
    try {
      const kpis = await analyticsService.getInstitutionKPIs();
      set({ institutionKPIs: kpis, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch institution KPIs',
        isLoading: false,
      });
    }
  },

  fetchFarmerKPIs: async (farmerId?: string) => {
    set({ isLoading: true, error: null });
    try {
      const kpis = await analyticsService.getFarmerKPIs(farmerId);
      set({ farmerKPIs: kpis, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch farmer KPIs',
        isLoading: false,
      });
    }
  },

  fetchRecommendations: async (farmerId?: string) => {
    set({ isLoading: true, error: null });
    try {
      const recommendations = await analyticsService.getRecommendations(farmerId);
      set({ recommendations, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch recommendations',
        isLoading: false,
      });
    }
  },

  fetchRecommendationById: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const recommendation = await analyticsService.getRecommendationById(id);
      set({ isLoading: false });
      return recommendation;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch recommendation',
        isLoading: false,
      });
      throw error;
    }
  },

  fetchHarvestTimeline: async () => {
    try {
      const harvestTimeline = await analyticsService.getHarvestTimeline();
      set({ harvestTimeline });
    } catch {
      // Use default data if endpoint not available
      set({
        harvestTimeline: [
          { month: 'Jan', harvested: 45, planned: 60 },
          { month: 'Feb', harvested: 52, planned: 55 },
          { month: 'Mar', harvested: 78, planned: 80 },
          { month: 'Apr', harvested: 0, planned: 70 },
          { month: 'May', harvested: 0, planned: 85 },
          { month: 'Jun', harvested: 0, planned: 90 },
        ],
      });
    }
  },

  fetchYieldDistribution: async () => {
    try {
      const yieldDistribution = await analyticsService.getYieldDistribution();
      set({ yieldDistribution });
    } catch {
      // Use default data if endpoint not available
      set({
        yieldDistribution: [
          { range: '<60 t/ha', count: 15 },
          { range: '60-80', count: 45 },
          { range: '80-100', count: 78 },
          { range: '100-120', count: 42 },
          { range: '>120', count: 20 },
        ],
      });
    }
  },

  fetchAlertDistribution: async () => {
    try {
      const alertDistribution = await analyticsService.getAlertDistribution();
      set({ alertDistribution });
    } catch {
      // Use default data if endpoint not available
      set({
        alertDistribution: [
          { name: 'Critical', value: 12, color: 'hsl(var(--destructive))' },
          { name: 'Warning', value: 28, color: 'hsl(var(--warning))' },
          { name: 'Normal', value: 160, color: 'hsl(var(--success))' },
        ],
      });
    }
  },

  fetchAllChartData: async () => {
    const store = useAnalyticsStore.getState();
    await Promise.all([
      store.fetchHarvestTimeline(),
      store.fetchYieldDistribution(),
      store.fetchAlertDistribution(),
    ]);
  },

  clearError: () => {
    set({ error: null });
  },
}));
