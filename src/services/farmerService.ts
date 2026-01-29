import { dbApi, handleApiError } from './api';
import {
  Farmer,
  ApiResponseWrapper,
  ApiPageResponse,
  CreateFarmerRequest,
  UpdateFarmerRequest,
  PaginatedResponse
} from '@/types';

// Backend farmer response format (matches actual API response)
interface BackendFarmer {
  id: string;
  firstName: string;
  lastName: string;
  fullName?: string;
  email?: string;
  phoneNumber?: string;
  nationalId?: string;
  county?: string;
  subCounty?: string;
  ward?: string;
  village?: string;
  bankName?: string;
  bankBranch?: string;
  accountNumber?: string;
  isActive?: boolean;
  parcelCount?: number;
  totalAreaHectares?: number;
  totalYieldTonnes?: number;
  dateCreated: string;
  parcels?: { id: string }[];
}

function transformFarmer(data: BackendFarmer): Farmer {
  // Derive status from isActive boolean
  const status = data.isActive === false ? 'INACTIVE' : 'ACTIVE';

  return {
    id: data.id,
    firstName: data.firstName || '',
    lastName: data.lastName || '',
    email: data.email || '',
    phone: data.phoneNumber || '',
    nationalId: data.nationalId || '',
    zone: data.county || '', // Using county as zone fallback
    county: data.county || '',
    subCounty: data.subCounty || '',
    ward: data.ward || '',
    village: data.village || '',
    bankName: data.bankName || '',
    bankAccount: data.accountNumber || '',
    status: status as 'ACTIVE' | 'PENDING' | 'FLAGGED' | 'INACTIVE',
    fieldsCount: data.parcelCount ?? data.parcels?.length ?? 0,
    totalArea: data.totalAreaHectares ?? 0,
    healthScore: 0, // Not provided by backend yet
    yieldEstimate: data.totalYieldTonnes ?? 0,
    riskLevel: 'LOW' as 'LOW' | 'MEDIUM' | 'HIGH', // Not provided by backend yet
    contractStatus: 'PENDING' as 'ACTIVE' | 'PENDING' | 'EXPIRED', // Not provided by backend yet
    createdAt: data.dateCreated,
    updatedAt: data.dateCreated,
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
      const pageData = response?.data?.data;

      return {
        data: pageData?.content?.map(transformFarmer) ?? [],
        total: pageData?.totalElements ?? 0,
        page: pageData?.number ?? 0,
        pageSize: pageData?.size ?? size,
        totalPages: pageData?.totalPages ?? 0,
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
      const data = response?.data?.data;
      return {
        total: data?.total ?? 0,
        active: data?.active ?? 0,
        pending: data?.pending ?? 0,
        highRisk: data?.highRisk ?? 0,
      };
    } catch (error) {
      // Return defaults if stats endpoint not available
      return { total: 0, active: 0, pending: 0, highRisk: 0 };
    }
  },
};
