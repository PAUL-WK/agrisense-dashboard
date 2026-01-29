import { accountsApi, handleApiError } from './api';
import {
  Alert,
  AlertSeverity,
  AlertStatus,
  AlertCategory,
  ApiResponseWrapper,
  ApiPageResponse,
  PaginatedResponse
} from '@/types';

// Backend alert response format
interface BackendAlert {
  id: string;
  title: string;
  description: string;
  severity: string;
  status: string;
  category: string;
  parcelId?: string;
  parcelName?: string;
  farmerId?: string;
  farmerName?: string;
  diagnosis?: string;
  prescription?: string;
  economicImpact?: string;
  dateCreated: string;
  dateResolved?: string;
}

function transformAlert(data: BackendAlert): Alert {
  return {
    id: data.id,
    title: data.title,
    description: data.description,
    severity: data.severity as AlertSeverity,
    status: data.status as AlertStatus,
    category: data.category as AlertCategory,
    parcelId: data.parcelId,
    parcelName: data.parcelName,
    farmerId: data.farmerId,
    farmerName: data.farmerName,
    diagnosis: data.diagnosis,
    prescription: data.prescription,
    economicImpact: data.economicImpact,
    createdAt: data.dateCreated,
    resolvedAt: data.dateResolved,
  };
}

export const alertService = {
  async getAll(page = 0, size = 10, filters?: {
    severity?: AlertSeverity;
    status?: AlertStatus;
    category?: AlertCategory;
    farmerId?: string;
  }): Promise<PaginatedResponse<Alert>> {
    try {
      const params = new URLSearchParams({ page: page.toString(), size: size.toString() });
      if (filters?.severity) params.append('severity', filters.severity);
      if (filters?.status) params.append('status', filters.status);
      if (filters?.category) params.append('category', filters.category);
      if (filters?.farmerId) params.append('farmerId', filters.farmerId);

      const response = await accountsApi.get<ApiResponseWrapper<ApiPageResponse<BackendAlert>>>(
        `/v1/alerts?${params}`
      );
      const pageData = response?.data?.data;

      return {
        data: pageData?.content?.map(transformAlert) ?? [],
        total: pageData?.totalElements ?? 0,
        page: pageData?.number ?? 0,
        pageSize: pageData?.size ?? size,
        totalPages: pageData?.totalPages ?? 0,
      };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getById(id: string): Promise<Alert> {
    try {
      const response = await accountsApi.get<ApiResponseWrapper<BackendAlert>>(`/v1/alerts/${id}`);
      return transformAlert(response.data.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async acknowledge(id: string): Promise<Alert> {
    try {
      const response = await accountsApi.put<ApiResponseWrapper<BackendAlert>>(
        `/v1/alerts/${id}/acknowledge`
      );
      return transformAlert(response.data.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async resolve(id: string): Promise<Alert> {
    try {
      const response = await accountsApi.put<ApiResponseWrapper<BackendAlert>>(
        `/v1/alerts/${id}/resolve`
      );
      return transformAlert(response.data.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getCounts(): Promise<{
    total: number;
    critical: number;
    warning: number;
    info: number;
    active: number;
    resolved: number;
  }> {
    try {
      const response = await accountsApi.get<ApiResponseWrapper<{
        total: number;
        critical: number;
        warning: number;
        info: number;
        active: number;
        resolved: number;
      }>>('/v1/alerts/counts');
      const data = response?.data?.data;
      return {
        total: data?.total ?? 0,
        critical: data?.critical ?? 0,
        warning: data?.warning ?? 0,
        info: data?.info ?? 0,
        active: data?.active ?? 0,
        resolved: data?.resolved ?? 0,
      };
    } catch (error) {
      // Return defaults if endpoint not available
      return { total: 0, critical: 0, warning: 0, info: 0, active: 0, resolved: 0 };
    }
  },

  async getByFarmer(farmerId: string, page = 0, size = 10): Promise<PaginatedResponse<Alert>> {
    return this.getAll(page, size, { farmerId });
  },

  async getActive(page = 0, size = 10): Promise<PaginatedResponse<Alert>> {
    return this.getAll(page, size, { status: 'ACTIVE' });
  },
};
