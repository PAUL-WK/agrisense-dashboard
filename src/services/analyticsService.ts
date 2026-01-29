import { accountsApi, aiApi, handleApiError } from './api';
import {
  InstitutionKPIs,
  FarmerKPIs,
  Recommendation,
  ApiResponseWrapper,
  DashboardStats
} from '@/types';

// Backend response types
interface BackendInstitutionStats {
  contractedFarmers: number;
  totalHectarage: number;
  predictedYield: number;
  atRiskContracts: number;
  harvestReady: number;
  farmerChange?: number;
  hectarageChange?: number;
  yieldChange?: number;
  atRiskChange?: number;
  harvestReadyChange?: number;
}

interface BackendFarmerStats {
  totalArea: number;
  predictedYield: number;
  activeAlerts: number;
  estimatedRevenue: number;
}

interface BackendRecommendation {
  id: string;
  category: string;
  priority: string;
  title: string;
  description: string;
  affectedParcels: string[];
  expectedBenefit: string;
  scientificBasis?: string;
  steps?: string[];
  estimatedCost?: number;
  estimatedBenefit?: number;
  dateCreated: string;
}

function transformRecommendation(data: BackendRecommendation): Recommendation {
  return {
    id: data.id,
    category: data.category as 'IRRIGATION' | 'FERTILIZER' | 'PEST_MANAGEMENT' | 'HARVESTING',
    priority: data.priority as 'HIGH' | 'MEDIUM' | 'LOW',
    title: data.title,
    description: data.description,
    affectedParcels: data.affectedParcels,
    expectedBenefit: data.expectedBenefit,
    scientificBasis: data.scientificBasis,
    steps: data.steps,
    costBenefit: data.estimatedCost && data.estimatedBenefit ? {
      cost: data.estimatedCost,
      benefit: data.estimatedBenefit,
    } : undefined,
    createdAt: data.dateCreated,
  };
}

export const analyticsService = {
  async getDashboardStats(): Promise<DashboardStats> {
    try {
      const response = await accountsApi.get<ApiResponseWrapper<BackendInstitutionStats>>(
        '/v1/analytics/dashboard'
      );
      const data = response?.data?.data;
      return {
        totalFarmers: data?.contractedFarmers ?? 0,
        totalParcels: 0,
        totalHectarage: data?.totalHectarage ?? 0,
        activeAlerts: 0,
        atRiskContracts: data?.atRiskContracts ?? 0,
        harvestReady: data?.harvestReady ?? 0,
        predictedYield: data?.predictedYield ?? 0,
        farmerChange: data?.farmerChange ?? 0,
        hectarageChange: data?.hectarageChange ?? 0,
        yieldChange: data?.yieldChange ?? 0,
      };
    } catch (error) {
      // Return defaults if endpoint fails
      return {
        totalFarmers: 0,
        totalParcels: 0,
        totalHectarage: 0,
        activeAlerts: 0,
        atRiskContracts: 0,
        harvestReady: 0,
        predictedYield: 0,
      };
    }
  },

  async getInstitutionKPIs(): Promise<InstitutionKPIs> {
    try {
      const response = await accountsApi.get<ApiResponseWrapper<BackendInstitutionStats>>(
        '/v1/analytics/institution/kpis'
      );
      const data = response?.data?.data;
      return {
        contractedFarmers: data?.contractedFarmers ?? 0,
        contractedFarmersChange: data?.farmerChange ?? 0,
        totalHectarage: data?.totalHectarage ?? 0,
        hectarageChange: data?.hectarageChange ?? 0,
        predictedYield: data?.predictedYield ?? 0,
        yieldUnit: 'tonnes',
        yieldChange: data?.yieldChange ?? 0,
        atRiskContracts: data?.atRiskContracts ?? 0,
        atRiskChange: data?.atRiskChange ?? 0,
        harvestReady: data?.harvestReady ?? 0,
        harvestReadyChange: data?.harvestReadyChange ?? 0,
      };
    } catch (error) {
      // Return defaults if endpoint fails
      return {
        contractedFarmers: 0,
        contractedFarmersChange: 0,
        totalHectarage: 0,
        hectarageChange: 0,
        predictedYield: 0,
        yieldUnit: 'tonnes',
        yieldChange: 0,
        atRiskContracts: 0,
        atRiskChange: 0,
        harvestReady: 0,
        harvestReadyChange: 0,
      };
    }
  },

  async getFarmerKPIs(farmerId?: string): Promise<FarmerKPIs> {
    try {
      const url = farmerId
        ? `/v1/analytics/farmer/${farmerId}/kpis`
        : '/v1/analytics/farmer/kpis';
      const response = await accountsApi.get<ApiResponseWrapper<BackendFarmerStats>>(url);
      const data = response?.data?.data;
      return {
        totalArea: data?.totalArea ?? 0,
        areaUnit: 'ha',
        predictedYield: data?.predictedYield ?? 0,
        yieldUnit: 'tonnes',
        activeAlerts: data?.activeAlerts ?? 0,
        estimatedRevenue: data?.estimatedRevenue ?? 0,
        currency: 'KES',
      };
    } catch (error) {
      // Return defaults if endpoint fails
      return {
        totalArea: 0,
        areaUnit: 'ha',
        predictedYield: 0,
        yieldUnit: 'tonnes',
        activeAlerts: 0,
        estimatedRevenue: 0,
        currency: 'KES',
      };
    }
  },

  async getRecommendations(farmerId?: string): Promise<Recommendation[]> {
    try {
      const url = farmerId
        ? `/v1/recommendations?farmerId=${farmerId}`
        : '/v1/recommendations';
      const response = await aiApi.get<ApiResponseWrapper<BackendRecommendation[]>>(url);
      return response?.data?.data?.map(transformRecommendation) ?? [];
    } catch (error) {
      // Return empty array if endpoint fails
      return [];
    }
  },

  async getRecommendationById(id: string): Promise<Recommendation> {
    try {
      const response = await aiApi.get<ApiResponseWrapper<BackendRecommendation>>(
        `/v1/recommendations/${id}`
      );
      return transformRecommendation(response.data.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getHarvestTimeline(): Promise<{ month: string; harvested: number; planned: number }[]> {
    try {
      const response = await accountsApi.get<ApiResponseWrapper<{
        month: string;
        harvested: number;
        planned: number;
      }[]>>('/v1/analytics/harvest-timeline');
      return response?.data?.data ?? [];
    } catch (error) {
      return [];
    }
  },

  async getYieldDistribution(): Promise<{ range: string; count: number }[]> {
    try {
      const response = await accountsApi.get<ApiResponseWrapper<{
        range: string;
        count: number;
      }[]>>('/v1/analytics/yield-distribution');
      return response?.data?.data ?? [];
    } catch (error) {
      return [];
    }
  },

  async getAlertDistribution(): Promise<{ name: string; value: number; color: string }[]> {
    try {
      const response = await accountsApi.get<ApiResponseWrapper<{
        name: string;
        value: number;
        color: string;
      }[]>>('/v1/analytics/alert-distribution');
      return response?.data?.data ?? [];
    } catch (error) {
      return [];
    }
  },
};
