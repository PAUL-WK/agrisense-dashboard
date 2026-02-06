import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  ChevronLeft,
  Layers,
  Eye,
  EyeOff,
  MoreVertical,
  Plus,
  Minus,
  X,
  Folder,
  FolderOpen,
} from 'lucide-react';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import OSM from 'ol/source/OSM';
import XYZ from 'ol/source/XYZ';
import TileWMS from 'ol/source/TileWMS';
import { fromLonLat, toLonLat } from 'ol/proj';
import GeoJSON from 'ol/format/GeoJSON';
import { Style, Fill, Stroke } from 'ol/style';
import { defaults as defaultControls, ScaleLine } from 'ol/control';
import 'ol/ol.css';

// GeoServer configuration - use proxy in development to avoid CORS
const GEOSERVER_URL = import.meta.env.DEV ? '/geoserver' : (import.meta.env.VITE_GEOSERVER_URL || 'http://localhost:8085/geoserver');

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Parcel } from '@/types';
import { parcelService } from '@/services/parcelService';
import { useToast } from '@/hooks/use-toast';

interface LegendItem {
  color: string;
  label: string;
}

interface LayerItem {
  id: string;
  name: string;
  visible: boolean;
  wmsLayer?: string;
  legend?: LegendItem[];
}

interface LayerGroup {
  id: string;
  name: string;
  expanded: boolean;
  layers: LayerItem[];
}

// Layer definitions - reusable across maps
const PARCEL_LAYERS: LayerItem[] = [
  { id: 'all-parcels', name: 'All Parcels', visible: true },
];

const HARVEST_LAYERS: LayerItem[] = [
  { id: 'harvesting', name: 'Harvesting Parcels', visible: true },
  { id: 'harvest-schedule', name: 'Harvest Schedule', visible: false },
];

const ANALYSIS_LAYERS: Record<string, LayerItem> = {
  health: {
    id: 'health',
    name: 'Health Status',
    visible: false,
    wmsLayer: 'sugarcane:health_styled',
    legend: [
      { color: '#228B22', label: 'Healthy (CI >= 1.80)' },
      { color: '#FFD700', label: 'Moderate (CI 1.50-1.80)' },
      { color: '#FFA500', label: 'Stressed (CI 1.30-1.50)' },
      { color: '#DC143C', label: 'Unhealthy (CI < 1.30)' },
    ],
  },
  vrm: {
    id: 'vrm',
    name: 'Variable Rate Map',
    visible: false,
    wmsLayer: 'sugarcane:vrm_styled',
    legend: [
      { color: '#22C55E', label: '150 kg/ha (Zone A)' },
      { color: '#EAB308', label: '180 kg/ha (Zone B)' },
      { color: '#F97316', label: '220 kg/ha (Zone C)' },
      { color: '#EF4444', label: '280 kg/ha (Zone D)' },
    ],
  },
  ci_green: {
    id: 'ci_green',
    name: 'Chlorophyll Index',
    visible: false,
    wmsLayer: 'sugarcane:ci_green_styled',
    legend: [
      { color: '#006400', label: 'Very High (> 2.0)' },
      { color: '#228B22', label: 'High (1.5 - 2.0)' },
      { color: '#ADFF2F', label: 'Moderate (1.0 - 1.5)' },
      { color: '#FFD700', label: 'Low (0.5 - 1.0)' },
      { color: '#FF4500', label: 'Very Low (< 0.5)' },
    ],
  },
  ndvi: {
    id: 'ndvi',
    name: 'NDVI Index',
    visible: false,
    wmsLayer: 'sugarcane:ndvi_styled',
    legend: [
      { color: '#006400', label: 'High (> 0.6)' },
      { color: '#228B22', label: 'Good (0.4 - 0.6)' },
      { color: '#ADFF2F', label: 'Moderate (0.2 - 0.4)' },
      { color: '#FFD700', label: 'Low (0 - 0.2)' },
      { color: '#FF4500', label: 'Very Low (< 0)' },
    ],
  },
  satellite_true: {
    id: 'satellite_true',
    name: 'Satellite (True Color)',
    visible: false,
    wmsLayer: 'sugarcane:satellite_true',
    legend: [
      { color: '#4a7c59', label: 'Vegetation' },
      { color: '#8B4513', label: 'Bare Soil' },
      { color: '#87CEEB', label: 'Water' },
    ],
  },
  satellite_false: {
    id: 'satellite_false',
    name: 'Satellite (Vegetation)',
    visible: false,
    wmsLayer: 'sugarcane:satellite_false',
    legend: [
      { color: '#FF0000', label: 'Dense Vegetation' },
      { color: '#00FF00', label: 'Healthy Crops' },
      { color: '#0000FF', label: 'Water/Bare Soil' },
    ],
  },
};

// Map configuration - defines layers and settings per map
interface MapConfig {
  title: string;
  description: string;
  layerGroups: LayerGroup[];
  defaultLayer?: string;
}

const MAP_CONFIGS: Record<string, MapConfig> = {
  'farms': {
    title: 'Farms',
    description: 'View all farm parcels and boundaries',
    layerGroups: [
      {
        id: 'parcels',
        name: 'Parcel Layers',
        expanded: true,
        layers: [...PARCEL_LAYERS],
      },
    ],
  },
  'health-status': {
    title: 'Health Status',
    description: 'Crop health classification based on Chlorophyll Index',
    defaultLayer: 'health',
    layerGroups: [
      {
        id: 'analysis',
        name: 'Analysis Layers',
        expanded: true,
        layers: [{ ...ANALYSIS_LAYERS.health }],
      },
    ],
  },
  'vrm': {
    title: 'Variable Rate Map',
    description: 'Precision fertilizer application zones',
    defaultLayer: 'vrm',
    layerGroups: [
      {
        id: 'analysis',
        name: 'Analysis Layers',
        expanded: true,
        layers: [{ ...ANALYSIS_LAYERS.vrm }],
      },
    ],
  },
  'harvesting': {
    title: 'Harvesting',
    description: 'Harvest planning and scheduling',
    layerGroups: [
      {
        id: 'harvest',
        name: 'Harvest Layers',
        expanded: true,
        layers: [...HARVEST_LAYERS],
      },
    ],
  },
  'biophysical': {
    title: 'Biophysical Indicators',
    description: 'Vegetation indices and satellite imagery analysis',
    layerGroups: [
      {
        id: 'analysis',
        name: 'Analysis Layers',
        expanded: true,
        layers: [
          { ...ANALYSIS_LAYERS.ci_green },
          { ...ANALYSIS_LAYERS.ndvi },
          { ...ANALYSIS_LAYERS.satellite_true },
          { ...ANALYSIS_LAYERS.satellite_false },
        ],
      },
    ],
  },
};

const MapCanvas = () => {
  const { id: mapId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Get map configuration
  const mapConfig = mapId ? MAP_CONFIGS[mapId] : undefined;

  // Map refs
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<Map | null>(null);
  const defaultLayerApplied = useRef(false);

  // UI State
  const [layersPanelOpen, setLayersPanelOpen] = useState(true);

  // Initialize layer groups from map config
  const getInitialLayerGroups = (): LayerGroup[] => {
    if (mapConfig?.layerGroups) {
      return mapConfig.layerGroups.map(g => ({
        ...g,
        layers: g.layers.map(l => ({ ...l })),
      }));
    }
    // Default fallback
    return [
      {
        id: 'parcels',
        name: 'Parcel Layers',
        expanded: true,
        layers: [...PARCEL_LAYERS],
      },
    ];
  };

  const [layerGroups, setLayerGroups] = useState<LayerGroup[]>(getInitialLayerGroups);

  // Reinitialize layer groups when map changes
  useEffect(() => {
    // Clean up existing WMS layers when map changes
    if (mapInstanceRef.current) {
      Object.values(wmsLayersRef.current).forEach((layer) => {
        mapInstanceRef.current?.removeLayer(layer);
      });
      wmsLayersRef.current = {};
    }

    // Reset default layer flag
    defaultLayerApplied.current = false;
    pendingDefaultLayer.current = mapConfig?.defaultLayer ?? null;

    // Update layer groups
    setLayerGroups(getInitialLayerGroups());
  }, [mapId]);

  // Store WMS layer instances
  const wmsLayersRef = useRef<Record<string, TileLayer<TileWMS>>>({});

  // Map State
  const [currentBasemap, setCurrentBasemap] = useState('satellite');
  const [coordinates, setCoordinates] = useState({ lat: 0.41, lon: 34.68 });
  const [zoomLevel, setZoomLevel] = useState(13);
  const [selectedParcel, setSelectedParcel] = useState<Parcel | null>(null);
  const [parcels, setParcels] = useState<Parcel[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Basemaps
  const basemaps: Record<string, string> = {
    satellite: 'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}',
    hybrid: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
    terrain: 'https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',
    streets: '', // OSM
  };

  // Get active layer with legend for dynamic legend display
  const activeLayerWithLegend = layerGroups
    .flatMap((g) => g.layers)
    .find((l) => l.visible && l.legend);

  // Legend items - dynamic based on active layer
  const legendTitle = activeLayerWithLegend?.name || mapConfig?.title || 'Map';
  const legendItems = activeLayerWithLegend?.legend || [];
  const showLegend = legendItems.length > 0;

  // Load parcels
  useEffect(() => {
    const fetchParcels = async () => {
      setIsLoading(true);
      try {
        const response = await parcelService.getAll(0, 1000);
        setParcels(response.data);
      } catch (err) {
        toast({
          title: 'Error',
          description: 'Failed to load parcels',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };
    fetchParcels();
  }, [toast]);

  // Store pending default layer to enable after map is ready
  const pendingDefaultLayer = useRef<string | null>(mapConfig?.defaultLayer ?? null);

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = new Map({
      target: mapContainerRef.current,
      layers: [
        new TileLayer({
          source: new XYZ({ url: basemaps.satellite }),
        }),
      ],
      view: new View({
        center: fromLonLat([34.68, 0.41]),
        zoom: 13,
      }),
      controls: defaultControls({ zoom: false }).extend([new ScaleLine({ units: 'metric' })]),
    });

    // Track pointer position
    map.on('pointermove', (e) => {
      const coord = map.getCoordinateFromPixel(e.pixel);
      if (coord) {
        const [lon, lat] = toLonLat(coord);
        setCoordinates({ lat, lon });
      }
    });

    // Track zoom level
    map.getView().on('change:resolution', () => {
      setZoomLevel(map.getView().getZoom() || 13);
    });

    // Handle click
    map.on('click', (evt) => {
      const feature = map.forEachFeatureAtPixel(evt.pixel, (f) => f);
      if (feature) {
        const props = feature.getProperties();
        if (props.parcel) {
          setSelectedParcel(props.parcel as Parcel);
        }
      } else {
        setSelectedParcel(null);
      }
    });

    // Change cursor on hover
    map.on('pointermove', (evt) => {
      const pixel = map.getEventPixel(evt.originalEvent);
      const hit = map.hasFeatureAtPixel(pixel);
      map.getTargetElement().style.cursor = hit ? 'pointer' : '';
    });

    mapInstanceRef.current = map;

    return () => {
      map.setTarget(undefined);
      mapInstanceRef.current = null;
    };
  }, []);

  // Update parcels layer - only show on 'farms' map
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    const map = mapInstanceRef.current;
    const layers = map.getLayers();

    // Remove existing parcel layers
    layers
      .getArray()
      .filter((l) => l.get('name') === 'parcels')
      .forEach((l) => map.removeLayer(l));

    // Only add parcels layer for the 'farms' map
    if (mapId !== 'farms' || parcels.length === 0) {
      // Still fit to extent for other maps (using parcels bounds)
      if (parcels.length > 0) {
        const features = parcels
          .filter((p) => p.geometry)
          .map((parcel) => {
            return new GeoJSON().readFeature(
              { type: 'Feature', geometry: parcel.geometry, properties: {} },
              { dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857' }
            );
          });
        if (features.length > 0) {
          const tempSource = new VectorSource({ features });
          map.getView().fit(tempSource.getExtent(), {
            padding: [50, 50, 50, 50],
            maxZoom: 16,
            duration: 500,
          });
        }
      }
      return;
    }

    // Create GeoJSON features from parcels
    const features = parcels
      .filter((p) => p.geometry)
      .map((parcel) => {
        return new GeoJSON().readFeature(
          {
            type: 'Feature',
            geometry: parcel.geometry,
            properties: { parcel },
          },
          {
            dataProjection: 'EPSG:4326',
            featureProjection: 'EPSG:3857',
          }
        );
      });

    const vectorSource = new VectorSource({ features });
    const vectorLayer = new VectorLayer({
      source: vectorSource,
      style: (feature) => getParcelStyle(feature.get('parcel')),
    });
    vectorLayer.set('name', 'parcels');

    map.addLayer(vectorLayer);

    // Fit to parcels extent
    if (features.length > 0) {
      const extent = vectorSource.getExtent();
      map.getView().fit(extent, {
        padding: [50, 50, 50, 50],
        maxZoom: 16,
        duration: 500,
      });
    }
  }, [parcels, mapId]);

  // Auto-enable default layer based on map configuration (runs after parcels load)
  useEffect(() => {
    if (!mapInstanceRef.current || defaultLayerApplied.current || isLoading) return;
    if (!pendingDefaultLayer.current) return;

    const defaultLayerId = pendingDefaultLayer.current;

    // Find the layer in any group
    let targetGroup: LayerGroup | undefined;
    let defaultLayer: LayerItem | undefined;

    for (const group of layerGroups) {
      const layer = group.layers.find((l) => l.id === defaultLayerId);
      if (layer) {
        targetGroup = group;
        defaultLayer = layer;
        break;
      }
    }

    if (defaultLayer && defaultLayer.wmsLayer && !defaultLayer.visible) {
      // Enable the layer after a short delay
      const timer = setTimeout(() => {
        if (!defaultLayerApplied.current) {
          defaultLayerApplied.current = true;
          pendingDefaultLayer.current = null;

          // Directly update layer visibility and add WMS layer
          const map = mapInstanceRef.current;
          if (!map || !targetGroup) return;

          // Create WMS layer
          const wmsLayer = new TileLayer({
            source: new TileWMS({
              url: `${GEOSERVER_URL}/wms`,
              params: {
                LAYERS: defaultLayer.wmsLayer,
                TILED: true,
                FORMAT: 'image/png',
                TRANSPARENT: true,
              },
              serverType: 'geoserver',
              crossOrigin: 'anonymous',
            }),
            opacity: 0.75,
            zIndex: 5,
          });
          wmsLayer.set('name', `wms-${defaultLayerId}`);
          wmsLayersRef.current[defaultLayerId] = wmsLayer;
          map.addLayer(wmsLayer);

          // Update state - enable the default layer
          setLayerGroups((prev) =>
            prev.map((g) =>
              g.id === targetGroup!.id
                ? {
                    ...g,
                    layers: g.layers.map((l) => ({ ...l, visible: l.id === defaultLayerId })),
                  }
                : g
            )
          );

          toast({
            title: mapConfig?.title || 'Map Loaded',
            description: `${defaultLayer.name} layer enabled`,
          });
        }
      }, 800);

      return () => clearTimeout(timer);
    }
  }, [isLoading, mapConfig, toast, layerGroups]);

  // Switch basemap
  const switchBasemap = (name: string) => {
    if (!mapInstanceRef.current) return;

    const map = mapInstanceRef.current;
    const layers = map.getLayers();
    const basemapLayer = layers.item(0);

    if (basemapLayer) {
      layers.removeAt(0);
    }

    let newLayer: TileLayer<OSM | XYZ>;
    if (name === 'streets') {
      newLayer = new TileLayer({ source: new OSM() });
    } else {
      newLayer = new TileLayer({ source: new XYZ({ url: basemaps[name] }) });
    }

    layers.insertAt(0, newLayer);
    setCurrentBasemap(name);
  };

  // Zoom controls
  const zoomIn = () => {
    if (mapInstanceRef.current) {
      const view = mapInstanceRef.current.getView();
      view.animate({ zoom: (view.getZoom() || 13) + 1, duration: 250 });
    }
  };

  const zoomOut = () => {
    if (mapInstanceRef.current) {
      const view = mapInstanceRef.current.getView();
      view.animate({ zoom: (view.getZoom() || 13) - 1, duration: 250 });
    }
  };

  // Layer controls
  const toggleGroup = (groupId: string) => {
    setLayerGroups((prev) =>
      prev.map((g) => (g.id === groupId ? { ...g, expanded: !g.expanded } : g))
    );
  };

  const toggleLayerVisibility = (groupId: string, layerId: string) => {
    const group = layerGroups.find((g) => g.id === groupId);
    const layer = group?.layers.find((l) => l.id === layerId);

    if (!layer) return;

    const newVisibility = !layer.visible;

    // Handle WMS layers
    if (layer.wmsLayer && mapInstanceRef.current) {
      const map = mapInstanceRef.current;

      if (newVisibility) {
        // Create WMS layer if not exists
        if (!wmsLayersRef.current[layerId]) {
          const wmsLayer = new TileLayer({
            source: new TileWMS({
              url: `${GEOSERVER_URL}/wms`,
              params: {
                LAYERS: layer.wmsLayer,
                TILED: true,
                FORMAT: 'image/png',
                TRANSPARENT: true,
              },
              serverType: 'geoserver',
              crossOrigin: 'anonymous',
            }),
            opacity: 0.75,
            zIndex: 5,
          });
          wmsLayer.set('name', `wms-${layerId}`);
          wmsLayersRef.current[layerId] = wmsLayer;
        }
        map.addLayer(wmsLayersRef.current[layerId]);

        // For groups with WMS layers, only allow one active at a time
        setLayerGroups((prev) =>
          prev.map((g) =>
            g.id === groupId
              ? {
                  ...g,
                  layers: g.layers.map((l) => {
                    if (l.id === layerId) return { ...l, visible: true };
                    // Turn off other WMS layers in the same group
                    if (l.visible && l.wmsLayer && wmsLayersRef.current[l.id]) {
                      map.removeLayer(wmsLayersRef.current[l.id]);
                    }
                    return { ...l, visible: false };
                  }),
                }
              : g
          )
        );
        return;
      } else {
        // Remove WMS layer from map
        if (wmsLayersRef.current[layerId]) {
          map.removeLayer(wmsLayersRef.current[layerId]);
        }
      }
    }

    // Standard visibility toggle
    setLayerGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? {
              ...g,
              layers: g.layers.map((l) => (l.id === layerId ? { ...l, visible: newVisibility } : l)),
            }
          : g
      )
    );
  };

  const clearSelection = () => {
    setSelectedParcel(null);
  };

  // Basemap thumbnails
  const getBasemapThumbnail = (name: string) => {
    const thumbnails: Record<string, string> = {
      satellite: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="60" height="40"><rect fill="#2d5a27" width="60" height="40"/><text x="8" y="25" font-size="10" fill="white">SAT</text></svg>')}`,
      hybrid: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="60" height="40"><rect fill="#3d7a37" width="60" height="40"/><text x="8" y="25" font-size="10" fill="white">HYB</text></svg>')}`,
      terrain: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="60" height="40"><rect fill="#a0522d" width="60" height="40"/><text x="8" y="25" font-size="10" fill="white">TER</text></svg>')}`,
      streets: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="60" height="40"><rect fill="#e8e8e8" width="60" height="40"/><text x="8" y="25" font-size="10" fill="#333">STR</text></svg>')}`,
    };
    return thumbnails[name];
  };

  return (
    <div className="h-[calc(100vh-64px)] bg-muted/30 relative overflow-hidden">
        {/* Map */}
        <div ref={mapContainerRef} className="w-full h-full" />

        {/* Map Title Header */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
          <div className="bg-card/95 backdrop-blur-sm rounded-lg shadow-lg px-4 py-2 flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => navigate('/institution/maps')}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="font-semibold text-sm">
                {mapConfig?.title || 'Map Canvas'}
              </h1>
              {mapConfig?.description && (
                <p className="text-[11px] text-muted-foreground">{mapConfig.description}</p>
              )}
            </div>
          </div>
        </div>

        {/* Layers Panel (Floating inside map) */}
        <div className="absolute top-4 left-4 z-10">
          <div className="bg-card rounded-lg shadow-lg overflow-hidden min-w-[220px]">
            {/* Panel Header */}
            <button
              className="flex items-center justify-between w-full px-3 py-2.5 hover:bg-muted/50 transition-colors"
              onClick={() => setLayersPanelOpen(!layersPanelOpen)}
            >
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-primary" />
                <span className="font-semibold text-sm">Layers</span>
              </div>
              <ChevronDown
                className={cn(
                  'w-4 h-4 text-muted-foreground transition-transform',
                  !layersPanelOpen && '-rotate-90'
                )}
              />
            </button>

            {/* Panel Content */}
            {layersPanelOpen && (
              <div className="border-t border-border px-2 py-2 max-h-[400px] overflow-y-auto">
                {layerGroups.map((group) => (
                  <div key={group.id} className="mb-1">
                    <button
                      className="flex items-center gap-2 w-full px-2 py-1.5 rounded hover:bg-muted text-sm"
                      onClick={() => toggleGroup(group.id)}
                    >
                      {group.expanded ? (
                        <FolderOpen className="w-4 h-4 text-primary" />
                      ) : (
                        <Folder className="w-4 h-4 text-primary" />
                      )}
                      <span className="flex-1 text-left font-medium text-primary">{group.name}</span>
                    </button>

                    {group.expanded && (
                      <div className="ml-6 mt-0.5 space-y-0.5">
                        {group.layers.map((layer) => (
                          <div
                            key={layer.id}
                            className="flex items-center gap-2 py-1 pr-1 group/layer"
                          >
                            <span
                              className={cn(
                                'flex-1 text-sm',
                                layer.visible ? 'text-primary' : 'text-muted-foreground'
                              )}
                            >
                              {layer.name}
                            </span>
                            <button
                              className="p-1 rounded hover:bg-muted"
                              onClick={() => toggleLayerVisibility(group.id, layer.id)}
                              title={layer.visible ? 'Hide layer' : 'Show layer'}
                            >
                              {layer.visible ? (
                                <Eye className="w-4 h-4 text-muted-foreground" />
                              ) : (
                                <EyeOff className="w-4 h-4 text-muted-foreground/50" />
                              )}
                            </button>
                            <button className="p-1 rounded hover:bg-muted opacity-0 group-hover/layer:opacity-100">
                              <MoreVertical className="w-4 h-4 text-muted-foreground" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Loading Overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-background/80 flex items-center justify-center z-20">
            <div className="text-center">
              <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">Loading map data...</p>
            </div>
          </div>
        )}

        {/* Zoom Controls (Right Side) */}
        <div className="absolute top-4 right-4 z-10">
          <div className="flex flex-col gap-0.5 bg-card rounded-lg shadow-md overflow-hidden">
            <Button variant="ghost" size="icon" className="h-10 w-10 rounded-none" onClick={zoomIn}>
              <Plus className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-10 w-10 rounded-none" onClick={zoomOut}>
              <Minus className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Basemap Switcher (Bottom Right) */}
        <div className="absolute bottom-10 right-4 z-10">
          <div className="flex gap-1 bg-card p-1 rounded-lg shadow-md">
            {Object.keys(basemaps).map((name) => (
              <button
                key={name}
                className={cn(
                  'w-14 h-10 rounded overflow-hidden border-2 transition-colors',
                  currentBasemap === name ? 'border-success' : 'border-transparent hover:border-muted-foreground/30'
                )}
                onClick={() => switchBasemap(name)}
              >
                <img
                  src={getBasemapThumbnail(name)}
                  alt={name}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Legend (Bottom Left, above scale) - only show when there's an active layer with legend */}
        {showLegend && (
          <div className="absolute bottom-12 left-4 z-10">
            <div className="bg-card/95 backdrop-blur-sm rounded-lg shadow-md p-3 min-w-[160px]">
              <h4 className="text-xs font-semibold text-foreground mb-2">{legendTitle}</h4>
              <div className="space-y-1.5">
                {legendItems.map((item) => (
                  <div key={item.label} className="flex items-center gap-2">
                    <div
                      className="w-5 h-3 rounded"
                      style={{ backgroundColor: item.color, opacity: 0.85 }}
                    />
                    <span className="text-[11px] text-muted-foreground">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Coordinates Display */}
        <div className="absolute bottom-2 right-4 z-10">
          <div className="bg-card/90 backdrop-blur-sm px-3 py-1.5 rounded text-[11px] text-muted-foreground flex gap-4">
            <span>Lat: {coordinates.lat.toFixed(6)}</span>
            <span>Lon: {coordinates.lon.toFixed(6)}</span>
            <span>Zoom: {zoomLevel.toFixed(1)}</span>
          </div>
        </div>

        {/* Selected Parcel Panel - only for farms map */}
        {mapId === 'farms' && selectedParcel && (
          <div className="absolute top-4 right-16 z-10 w-72">
            <div className="bg-card rounded-xl shadow-lg overflow-hidden">
              <div className="flex items-center justify-between p-3 border-b border-border">
                <span className="font-semibold text-sm">{selectedParcel.name || 'Parcel Details'}</span>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={clearSelection}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <div className="p-3 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Code</span>
                  <span className="font-medium">{selectedParcel.code || 'N/A'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Farmer</span>
                  <span className="font-medium">{selectedParcel.farmerName || 'N/A'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Area</span>
                  <span className="font-medium">{selectedParcel.area?.toFixed(2) || 'N/A'} ha</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Variety</span>
                  <span className="font-medium">{selectedParcel.variety || 'N/A'}</span>
                </div>
                <div className="flex justify-between text-sm items-center">
                  <span className="text-muted-foreground">Status</span>
                  <Badge
                    variant={
                      selectedParcel.status === 'Active'
                        ? 'default'
                        : selectedParcel.status === 'Harvesting'
                        ? 'secondary'
                        : 'outline'
                    }
                  >
                    {selectedParcel.status || 'N/A'}
                  </Badge>
                </div>
              </div>
              <div className="p-3 border-t border-border">
                <Button
                  className="w-full"
                  size="sm"
                  onClick={() => navigate(`/institution/land/parcels/${selectedParcel.id}`)}
                >
                  View Details
                </Button>
              </div>
            </div>
          </div>
        )}
    </div>
  );
};

// Helper function for parcel styling
function getParcelStyle(parcel: Parcel): Style {
  const healthScore = parcel.healthScore || 0;
  let fillColor: string;

  if (healthScore >= 75) {
    fillColor = 'rgba(34, 197, 94, 0.3)';
  } else if (healthScore >= 50) {
    fillColor = 'rgba(234, 179, 8, 0.3)';
  } else {
    fillColor = 'rgba(239, 68, 68, 0.3)';
  }

  return new Style({
    fill: new Fill({ color: fillColor }),
    stroke: new Stroke({
      color: healthScore >= 75 ? '#22c55e' : healthScore >= 50 ? '#eab308' : '#ef4444',
      width: 2,
    }),
  });
}

export default MapCanvas;
