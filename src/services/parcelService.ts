import { dbApi, handleApiError } from './api';
import {
  Parcel,
  ApiResponseWrapper,
  ApiPageResponse,
  CreateParcelRequest,
  UpdateParcelRequest,
  PaginatedResponse
} from '@/types';

// Backend parcel response format
interface BackendParcel {
  id: string;
  parcelCode: string;
  name: string;
  farmerId: string;
  farmerName?: string;
  farmer?: {
    id: string;
    firstName: string;
    lastName: string;
  };
  area: number;
  county: string;
  subCounty: string;
  variety: string;
  plantingDate: string;
  expectedHarvestDate?: string;
  healthScore?: number;
  status: string;
  contractStatus?: string;
  geometry?: {
    type: string;
    coordinates: number[] | number[][] | number[][][];
  };
  dateCreated: string;
  dateModified?: string;
}

function transformParcel(data: BackendParcel): Parcel {
  const farmerName = data.farmerName ||
    (data.farmer ? `${data.farmer.firstName} ${data.farmer.lastName}` : 'Unknown');

  return {
    id: data.id,
    code: data.parcelCode,
    name: data.name,
    farmerId: data.farmerId || data.farmer?.id || '',
    farmerName,
    area: data.area,
    county: data.county,
    subCounty: data.subCounty,
    variety: data.variety,
    plantingDate: data.plantingDate,
    expectedHarvest: data.expectedHarvestDate || '',
    healthScore: data.healthScore || 0,
    status: (data.status as 'ACTIVE' | 'DORMANT' | 'HARVESTED') || 'ACTIVE',
    contractStatus: (data.contractStatus as 'UNDER_CONTRACT' | 'NOT_CONTRACTED') || 'NOT_CONTRACTED',
    geometry: data.geometry,
    createdAt: data.dateCreated,
    updatedAt: data.dateModified || data.dateCreated,
  };
}

export const parcelService = {
  async getAll(page = 0, size = 10, search?: string): Promise<PaginatedResponse<Parcel>> {
    try {
      const params = new URLSearchParams({ page: page.toString(), size: size.toString() });
      if (search) params.append('search', search);

      const response = await dbApi.get<ApiResponseWrapper<ApiPageResponse<BackendParcel>>>(
        `/v1/parcels?${params}`
      );
      const pageData = response.data.data;

      return {
        data: pageData.content.map(transformParcel),
        total: pageData.totalElements,
        page: pageData.number,
        pageSize: pageData.size,
        totalPages: pageData.totalPages,
      };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getById(id: string): Promise<Parcel> {
    try {
      const response = await dbApi.get<ApiResponseWrapper<BackendParcel>>(`/v1/parcels/${id}`);
      return transformParcel(response.data.data);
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
      const pageData = response.data.data;

      return {
        data: pageData.content.map(transformParcel),
        total: pageData.totalElements,
        page: pageData.number,
        pageSize: pageData.size,
        totalPages: pageData.totalPages,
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
      return response.data.data;
    } catch (error) {
      // Return defaults if stats endpoint not available
      return { total: 0, totalArea: 0, active: 0, withAlerts: 0, underContract: 0 };
    }
  },

  async getAllWithGeometry(): Promise<Parcel[]> {
    try {
      const response = await dbApi.get<ApiResponseWrapper<BackendParcel[]>>('/v1/parcels/geojson');
      return response.data.data.map(transformParcel);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};
