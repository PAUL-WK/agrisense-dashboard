import { dbApi, handleApiError } from './api';
import {
  Farmer,
  ApiResponseWrapper,
  ApiPageResponse,
  CreateFarmerRequest,
  UpdateFarmerRequest,
  PaginatedResponse
} from '@/types';

// Backend farmer response format
interface BackendFarmer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  nationalId: string;
  zone: string;
  county: string;
  subCounty: string;
  ward: string;
  village: string;
  bankName?: string;
  bankAccount?: string;
  status: string;
  parcels?: { id: string }[];
  totalArea?: number;
  healthScore?: number;
  yieldEstimate?: number;
  riskLevel?: string;
  contractStatus?: string;
  dateCreated: string;
  dateModified?: string;
}

function transformFarmer(data: BackendFarmer): Farmer {
  return {
    id: data.id,
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    phone: data.phoneNumber,
    nationalId: data.nationalId,
    zone: data.zone,
    county: data.county,
    subCounty: data.subCounty,
    ward: data.ward,
    village: data.village,
    bankName: data.bankName,
    bankAccount: data.bankAccount,
    status: (data.status as 'ACTIVE' | 'PENDING' | 'FLAGGED' | 'INACTIVE') || 'PENDING',
    fieldsCount: data.parcels?.length || 0,
    totalArea: data.totalArea || 0,
    healthScore: data.healthScore || 0,
    yieldEstimate: data.yieldEstimate || 0,
    riskLevel: (data.riskLevel as 'LOW' | 'MEDIUM' | 'HIGH') || 'LOW',
    contractStatus: (data.contractStatus as 'ACTIVE' | 'PENDING' | 'EXPIRED') || 'PENDING',
    createdAt: data.dateCreated,
    updatedAt: data.dateModified || data.dateCreated,
  };
}

export const farmerService = {
  async getAll(page = 0, size = 10, search?: string): Promise<PaginatedResponse<Farmer>> {
    try {
      const params = new URLSearchParams({ page: page.toString(), size: size.toString() });
      if (search) params.append('search', search);

      const response = await dbApi.get<ApiResponseWrapper<ApiPageResponse<BackendFarmer>>>(
        `/v1/farmers?${params}`
      );
      const pageData = response.data.data;

      return {
        data: pageData.content.map(transformFarmer),
        total: pageData.totalElements,
        page: pageData.number,
        pageSize: pageData.size,
        totalPages: pageData.totalPages,
      };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getById(id: string): Promise<Farmer> {
    try {
      const response = await dbApi.get<ApiResponseWrapper<BackendFarmer>>(`/v1/farmers/${id}`);
      return transformFarmer(response.data.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async create(data: CreateFarmerRequest): Promise<Farmer> {
    try {
      const payload = {
        ...data,
        phoneNumber: data.phone,
      };
      const response = await dbApi.post<ApiResponseWrapper<BackendFarmer>>('/v1/farmers', payload);
      return transformFarmer(response.data.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async update(id: string, data: UpdateFarmerRequest): Promise<Farmer> {
    try {
      const payload = {
        ...data,
        phoneNumber: data.phone,
      };
      const response = await dbApi.put<ApiResponseWrapper<BackendFarmer>>(`/v1/farmers/${id}`, payload);
      return transformFarmer(response.data.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async delete(id: string): Promise<void> {
    try {
      await dbApi.delete(`/v1/farmers/${id}`);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async search(query: string, page = 0, size = 10): Promise<PaginatedResponse<Farmer>> {
    return this.getAll(page, size, query);
  },

  async getStats(): Promise<{ total: number; active: number; pending: number; highRisk: number }> {
    try {
      const response = await dbApi.get<ApiResponseWrapper<{
        total: number;
        active: number;
        pending: number;
        highRisk: number;
      }>>('/v1/farmers/stats');
      return response.data.data;
    } catch (error) {
      // Return defaults if stats endpoint not available
      return { total: 0, active: 0, pending: 0, highRisk: 0 };
    }
  },
};
