import { gisApi, handleApiError } from './api';
import {
  MapConfig,
  MapLayer,
  Basemap,
  ApiResponseWrapper,
  CreateMapRequest,
  UpdateMapRequest
} from '@/types';

// Backend map response format
interface BackendMapConfig {
  id: string;
  name: string;
  description?: string;
  isPublic: boolean;
  basemapId: string;
  centerX: number;
  centerY: number;
  zoom: number;
  dateCreated: string;
  dateModified?: string;
}

interface BackendLayer {
  id: string;
  name: string;
  layerType: string;
  visible: boolean;
  opacity: number;
  sourceUrl: string;
  style?: Record<string, unknown>;
}

function transformMapConfig(data: BackendMapConfig): MapConfig {
  return {
    id: data.id,
    name: data.name,
    description: data.description,
    isPublic: data.isPublic,
    basemapId: data.basemapId,
    center: [data.centerX, data.centerY],
    zoom: data.zoom,
    createdAt: data.dateCreated,
    updatedAt: data.dateModified || data.dateCreated,
  };
}

function transformLayer(data: BackendLayer): MapLayer {
  return {
    id: data.id,
    name: data.name,
    type: data.layerType as 'VECTOR' | 'RASTER' | 'WMS' | 'WFS',
    visible: data.visible,
    opacity: data.opacity,
    source: data.sourceUrl,
    style: data.style,
  };
}

// Default basemaps
const defaultBasemaps: Basemap[] = [
  {
    id: 'osm',
    name: 'OpenStreetMap',
    type: 'OSM',
    url: 'https://{a-c}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  },
  {
    id: 'satellite',
    name: 'Satellite',
    type: 'SATELLITE',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  },
  {
    id: 'terrain',
    name: 'Terrain',
    type: 'TERRAIN',
    url: 'https://{a-c}.tile.opentopomap.org/{z}/{x}/{y}.png',
  },
];

export const mapService = {
  async getAll(): Promise<MapConfig[]> {
    try {
      const response = await gisApi.get<ApiResponseWrapper<BackendMapConfig[]>>('/v1/maps');
      return response.data.data.map(transformMapConfig);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getById(id: string): Promise<MapConfig> {
    try {
      const response = await gisApi.get<ApiResponseWrapper<BackendMapConfig>>(`/v1/maps/${id}`);
      return transformMapConfig(response.data.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async create(data: CreateMapRequest): Promise<MapConfig> {
    try {
      const payload = {
        name: data.name,
        description: data.description,
        isPublic: data.isPublic ?? false,
        basemapId: data.basemapId ?? 'osm',
        centerX: data.center?.[0] ?? 34.75,
        centerY: data.center?.[1] ?? -0.09,
        zoom: data.zoom ?? 10,
      };
      const response = await gisApi.post<ApiResponseWrapper<BackendMapConfig>>('/v1/maps', payload);
      return transformMapConfig(response.data.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async update(id: string, data: UpdateMapRequest): Promise<MapConfig> {
    try {
      const payload: Record<string, unknown> = { ...data };
      if (data.center) {
        payload.centerX = data.center[0];
        payload.centerY = data.center[1];
        delete payload.center;
      }
      const response = await gisApi.put<ApiResponseWrapper<BackendMapConfig>>(`/v1/maps/${id}`, payload);
      return transformMapConfig(response.data.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async delete(id: string): Promise<void> {
    try {
      await gisApi.delete(`/v1/maps/${id}`);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getLayers(mapId: string): Promise<MapLayer[]> {
    try {
      const response = await gisApi.get<ApiResponseWrapper<BackendLayer[]>>(`/v1/maps/${mapId}/layers`);
      return response.data.data.map(transformLayer);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async addLayer(mapId: string, layer: Omit<MapLayer, 'id'>): Promise<MapLayer> {
    try {
      const payload = {
        name: layer.name,
        layerType: layer.type,
        visible: layer.visible,
        opacity: layer.opacity,
        sourceUrl: layer.source,
        style: layer.style,
      };
      const response = await gisApi.post<ApiResponseWrapper<BackendLayer>>(
        `/v1/maps/${mapId}/layers`,
        payload
      );
      return transformLayer(response.data.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async updateLayer(mapId: string, layerId: string, data: Partial<MapLayer>): Promise<MapLayer> {
    try {
      const payload: Record<string, unknown> = {};
      if (data.name !== undefined) payload.name = data.name;
      if (data.type !== undefined) payload.layerType = data.type;
      if (data.visible !== undefined) payload.visible = data.visible;
      if (data.opacity !== undefined) payload.opacity = data.opacity;
      if (data.source !== undefined) payload.sourceUrl = data.source;
      if (data.style !== undefined) payload.style = data.style;

      const response = await gisApi.put<ApiResponseWrapper<BackendLayer>>(
        `/v1/maps/${mapId}/layers/${layerId}`,
        payload
      );
      return transformLayer(response.data.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async removeLayer(mapId: string, layerId: string): Promise<void> {
    try {
      await gisApi.delete(`/v1/maps/${mapId}/layers/${layerId}`);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  getBasemaps(): Basemap[] {
    return defaultBasemaps;
  },

  getBasemapById(id: string): Basemap | undefined {
    return defaultBasemaps.find(b => b.id === id);
  },

  // Get WMS capabilities from GeoServer
  async getWMSCapabilities(): Promise<{ layers: string[] }> {
    try {
      const response = await gisApi.get<ApiResponseWrapper<{ layers: string[] }>>('/v1/geoserver/layers');
      return response.data.data;
    } catch (error) {
      return { layers: [] };
    }
  },

  // Get GeoServer WMS URL
  getGeoServerWMSUrl(): string {
    return 'http://localhost:8082/geoserver/wms';
  },
};
