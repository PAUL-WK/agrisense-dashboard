import { dbApi, handleApiError } from './api';
import { indicesService } from './indicesService';
import {
  Parcel,
  ApiResponseWrapper,
  ApiPageResponse,
  CreateParcelRequest,
  UpdateParcelRequest,
  PaginatedResponse
} from '@/types';

// Backend parcel response format (matches actual API response)
interface BackendParcel {
  id: string;
  parcelCode: string;
  parcelName?: string;
  farmerId: string;
  farmerName?: string;
  farmerPhone?: string;
  areaHectares?: number;
  county?: string;
  subCounty?: string;
  ward?: string;
  varietyName?: string;
  varietyCode?: string;
  plantingDate?: string;
  expectedHarvestDate?: string;
  isActive?: boolean;
  contractNumber?: string;
  boundaryGeojson?: {
    type: string;
    coordinates: number[] | number[][] | number[][][];
  };
  centroidGeojson?: {
    type: string;
    coordinates: number[];
  };
  dateCreated: string;
}

function transformParcel(data: BackendParcel, healthScore = 0): Parcel {
  // Derive status from isActive boolean
  const status = data.isActive === false ? 'DORMANT' : 'ACTIVE';

  return {
    id: data.id,
    code: data.parcelCode || '',
    name: data.parcelName || '',
    farmerId: data.farmerId || '',
    farmerName: data.farmerName || 'Unknown',
    area: data.areaHectares ?? 0,
    county: data.county || '',
    subCounty: data.subCounty || '',
    variety: data.varietyName || data.varietyCode || 'N/A',
    plantingDate: data.plantingDate || '',
    expectedHarvest: data.expectedHarvestDate || '',
    healthScore,
    status: status as 'ACTIVE' | 'DORMANT' | 'HARVESTED',
    contractStatus: data.contractNumber ? 'UNDER_CONTRACT' : 'NOT_CONTRACTED',
    geometry: data.boundaryGeojson,
    createdAt: data.dateCreated,
    updatedAt: data.dateCreated,
  };
}

/** Fetch latest indices for parcels and enrich with health scores */
async function enrichParcelsWithHealth(backendParcels: BackendParcel[]): Promise<Parcel[]> {
  const parcels = backendParcels.map(p => transformParcel(p));

  // Fetch health scores in parallel (fire-and-forget failures)
  const healthPromises = parcels.map(async (parcel) => {
    try {
      const latest = await indicesService.getLatest(parcel.id);
      if (latest) {
        parcel.healthScore = indicesService.deriveHealthScore(latest.ndviMean);
      }
    } catch {
      // Silently skip — health score stays 0
    }
  });

  await Promise.allSettled(healthPromises);
  return parcels;
}

export const parcelService = {
  async getAll(page = 0, size = 10, search?: string): Promise<PaginatedResponse<Parcel>> {
    try {
      const params = new URLSearchParams({ page: page.toString(), size: size.toString() });
      if (search) params.append('search', search);

      const response = await dbApi.get<ApiResponseWrapper<ApiPageResponse<BackendParcel>>>(
        `/v1/parcels?${params}`
      );
      const pageData = response?.data?.data;

      const enrichedParcels = await enrichParcelsWithHealth(pageData?.content ?? []);
      return {
        data: enrichedParcels,
        total: pageData?.totalElements ?? 0,
        page: pageData?.number ?? 0,
        pageSize: pageData?.size ?? size,
        totalPages: pageData?.totalPages ?? 0,
      };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getById(id: string): Promise<Parcel> {
    try {
      const response = await dbApi.get<ApiResponseWrapper<BackendParcel>>(`/v1/parcels/${id}`);
      const parcel = transformParcel(response.data.data);
      try {
        const latest = await indicesService.getLatest(parcel.id);
        if (latest) {
          parcel.healthScore = indicesService.deriveHealthScore(latest.ndviMean);
        }
      } catch {
        // Health score stays 0
      }
      return parcel;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getByFarmerId(farmerId: string, page = 0, size = 10): Promise<PaginatedResponse<Parcel>> {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        size: size.toString(),
        farmerId
      });

      const response = await dbApi.get<ApiResponseWrapper<ApiPageResponse<BackendParcel>>>(
        `/v1/parcels?${params}`
      );
      const pageData = response?.data?.data;
      const enrichedParcels = await enrichParcelsWithHealth(pageData?.content ?? []);

      return {
        data: enrichedParcels,
        total: pageData?.totalElements ?? 0,
        page: pageData?.number ?? 0,
        pageSize: pageData?.size ?? size,
        totalPages: pageData?.totalPages ?? 0,
      };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async create(data: CreateParcelRequest): Promise<Parcel> {
    try {
      const response = await dbApi.post<ApiResponseWrapper<BackendParcel>>('/v1/parcels', data);
      return transformParcel(response.data.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async update(id: string, data: UpdateParcelRequest): Promise<Parcel> {
    try {
      const response = await dbApi.put<ApiResponseWrapper<BackendParcel>>(`/v1/parcels/${id}`, data);
      return transformParcel(response.data.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async delete(id: string): Promise<void> {
    try {
      await dbApi.delete(`/v1/parcels/${id}`);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getStats(): Promise<{
    total: number;
    totalArea: number;
    active: number;
    withAlerts: number;
    underContract: number;
  }> {
    try {
      const response = await dbApi.get<ApiResponseWrapper<{
        total: number;
        totalArea: number;
        active: number;
        withAlerts: number;
        underContract: number;
      }>>('/v1/parcels/stats');
      const data = response?.data?.data;
      return {
        total: data?.total ?? 0,
        totalArea: data?.totalArea ?? 0,
        active: data?.active ?? 0,
        withAlerts: data?.withAlerts ?? 0,
        underContract: data?.underContract ?? 0,
      };
    } catch (error) {
      // Return defaults if stats endpoint not available
      return { total: 0, totalArea: 0, active: 0, withAlerts: 0, underContract: 0 };
    }
  },

  async getAllWithGeometry(): Promise<Parcel[]> {
    try {
      const response = await dbApi.get<ApiResponseWrapper<BackendParcel[]>>('/v1/parcels/geojson');
      return enrichParcelsWithHealth(response.data.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};
