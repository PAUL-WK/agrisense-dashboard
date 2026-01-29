import { create } from 'zustand';
import { MapConfig, MapLayer, Basemap, CreateMapRequest, UpdateMapRequest } from '@/types';
import { mapService } from '@/services/mapService';

interface MapState {
  // Data
  maps: MapConfig[];
  currentMap: MapConfig | null;
  layers: MapLayer[];
  basemaps: Basemap[];
  selectedBasemap: Basemap | null;

  // Map viewport
  center: [number, number];
  zoom: number;

  // UI State
  isLoading: boolean;
  error: string | null;
  layerPanelOpen: boolean;

  // Actions
  fetchMaps: () => Promise<void>;
  fetchMapById: (id: string) => Promise<MapConfig>;
  createMap: (data: CreateMapRequest) => Promise<MapConfig>;
  updateMap: (id: string, data: UpdateMapRequest) => Promise<MapConfig>;
  deleteMap: (id: string) => Promise<void>;

  // Layer actions
  fetchLayers: (mapId: string) => Promise<void>;
  addLayer: (mapId: string, layer: Omit<MapLayer, 'id'>) => Promise<MapLayer>;
  updateLayer: (mapId: string, layerId: string, data: Partial<MapLayer>) => Promise<MapLayer>;
  removeLayer: (mapId: string, layerId: string) => Promise<void>;
  toggleLayerVisibility: (layerId: string) => void;
  setLayerOpacity: (layerId: string, opacity: number) => void;

  // Basemap actions
  loadBasemaps: () => void;
  setSelectedBasemap: (basemap: Basemap) => void;

  // Viewport actions
  setCenter: (center: [number, number]) => void;
  setZoom: (zoom: number) => void;
  setViewport: (center: [number, number], zoom: number) => void;

  // UI actions
  setCurrentMap: (map: MapConfig | null) => void;
  toggleLayerPanel: () => void;
  clearError: () => void;
}

// Default center on Kenya (Western region - sugarcane belt)
const DEFAULT_CENTER: [number, number] = [34.75, -0.09];
const DEFAULT_ZOOM = 10;

export const useMapStore = create<MapState>((set, get) => ({
  // Initial state
  maps: [],
  currentMap: null,
  layers: [],
  basemaps: [],
  selectedBasemap: null,
  center: DEFAULT_CENTER,
  zoom: DEFAULT_ZOOM,
  isLoading: false,
  error: null,
  layerPanelOpen: true,

  // Map CRUD actions
  fetchMaps: async () => {
    set({ isLoading: true, error: null });
    try {
      const maps = await mapService.getAll();
      set({ maps, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch maps',
        isLoading: false,
      });
    }
  },

  fetchMapById: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const map = await mapService.getById(id);
      set({
        currentMap: map,
        center: map.center,
        zoom: map.zoom,
        isLoading: false,
      });
      // Also load layers and set basemap
      await get().fetchLayers(id);
      const basemap = mapService.getBasemapById(map.basemapId);
      if (basemap) {
        set({ selectedBasemap: basemap });
      }
      return map;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch map',
        isLoading: false,
      });
      throw error;
    }
  },

  createMap: async (data: CreateMapRequest) => {
    set({ isLoading: true, error: null });
    try {
      const map = await mapService.create(data);
      set((state) => ({
        maps: [...state.maps, map],
        isLoading: false,
      }));
      return map;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to create map',
        isLoading: false,
      });
      throw error;
    }
  },

  updateMap: async (id: string, data: UpdateMapRequest) => {
    set({ isLoading: true, error: null });
    try {
      const map = await mapService.update(id, data);
      set((state) => ({
        maps: state.maps.map((m) => (m.id === id ? map : m)),
        currentMap: state.currentMap?.id === id ? map : state.currentMap,
        isLoading: false,
      }));
      return map;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update map',
        isLoading: false,
      });
      throw error;
    }
  },

  deleteMap: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await mapService.delete(id);
      set((state) => ({
        maps: state.maps.filter((m) => m.id !== id),
        currentMap: state.currentMap?.id === id ? null : state.currentMap,
        isLoading: false,
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to delete map',
        isLoading: false,
      });
      throw error;
    }
  },

  // Layer actions
  fetchLayers: async (mapId: string) => {
    try {
      const layers = await mapService.getLayers(mapId);
      set({ layers });
    } catch {
      // Silently fail - layers are optional
      set({ layers: [] });
    }
  },

  addLayer: async (mapId: string, layer: Omit<MapLayer, 'id'>) => {
    set({ isLoading: true, error: null });
    try {
      const newLayer = await mapService.addLayer(mapId, layer);
      set((state) => ({
        layers: [...state.layers, newLayer],
        isLoading: false,
      }));
      return newLayer;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to add layer',
        isLoading: false,
      });
      throw error;
    }
  },

  updateLayer: async (mapId: string, layerId: string, data: Partial<MapLayer>) => {
    set({ isLoading: true, error: null });
    try {
      const layer = await mapService.updateLayer(mapId, layerId, data);
      set((state) => ({
        layers: state.layers.map((l) => (l.id === layerId ? layer : l)),
        isLoading: false,
      }));
      return layer;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update layer',
        isLoading: false,
      });
      throw error;
    }
  },

  removeLayer: async (mapId: string, layerId: string) => {
    set({ isLoading: true, error: null });
    try {
      await mapService.removeLayer(mapId, layerId);
      set((state) => ({
        layers: state.layers.filter((l) => l.id !== layerId),
        isLoading: false,
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to remove layer',
        isLoading: false,
      });
      throw error;
    }
  },

  toggleLayerVisibility: (layerId: string) => {
    set((state) => ({
      layers: state.layers.map((l) =>
        l.id === layerId ? { ...l, visible: !l.visible } : l
      ),
    }));
  },

  setLayerOpacity: (layerId: string, opacity: number) => {
    set((state) => ({
      layers: state.layers.map((l) =>
        l.id === layerId ? { ...l, opacity } : l
      ),
    }));
  },

  // Basemap actions
  loadBasemaps: () => {
    const basemaps = mapService.getBasemaps();
    set({
      basemaps,
      selectedBasemap: basemaps[0], // Default to first (OSM)
    });
  },

  setSelectedBasemap: (basemap: Basemap) => {
    set({ selectedBasemap: basemap });
  },

  // Viewport actions
  setCenter: (center: [number, number]) => {
    set({ center });
  },

  setZoom: (zoom: number) => {
    set({ zoom });
  },

  setViewport: (center: [number, number], zoom: number) => {
    set({ center, zoom });
  },

  // UI actions
  setCurrentMap: (map: MapConfig | null) => {
    set({ currentMap: map });
    if (map) {
      set({ center: map.center, zoom: map.zoom });
    }
  },

  toggleLayerPanel: () => {
    set((state) => ({ layerPanelOpen: !state.layerPanelOpen }));
  },

  clearError: () => {
    set({ error: null });
  },
}));
