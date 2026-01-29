import { useEffect, useRef, useState } from 'react';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import OSM from 'ol/source/OSM';
import XYZ from 'ol/source/XYZ';
import { fromLonLat, toLonLat } from 'ol/proj';
import GeoJSON from 'ol/format/GeoJSON';
import { Style, Fill, Stroke } from 'ol/style';
import { Feature } from 'ol';
import { Geometry } from 'ol/geom';
import Overlay from 'ol/Overlay';
import { defaults as defaultControls, ScaleLine, ZoomSlider } from 'ol/control';
import 'ol/ol.css';

import { useMapStore } from '@/stores/mapStore';
import { Parcel, Basemap } from '@/types';

interface MapContainerProps {
  parcels?: Parcel[];
  onParcelClick?: (parcel: Parcel) => void;
  onMapMove?: (center: [number, number], zoom: number) => void;
  showControls?: boolean;
  className?: string;
}

export const MapContainer = ({
  parcels = [],
  onParcelClick,
  onMapMove,
  showControls = true,
  className = '',
}: MapContainerProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<Map | null>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<Overlay | null>(null);
  const [selectedParcel, setSelectedParcel] = useState<Parcel | null>(null);

  const { center, zoom, selectedBasemap, loadBasemaps, setViewport } = useMapStore();

  // Load basemaps on mount
  useEffect(() => {
    loadBasemaps();
  }, [loadBasemaps]);

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Create overlay for popup
    const overlay = new Overlay({
      element: popupRef.current!,
      autoPan: {
        animation: {
          duration: 250,
        },
      },
    });
    overlayRef.current = overlay;

    // Create map
    const map = new Map({
      target: mapRef.current,
      layers: [
        new TileLayer({
          source: new OSM(),
        }),
      ],
      view: new View({
        center: fromLonLat(center),
        zoom: zoom,
      }),
      overlays: [overlay],
      controls: showControls
        ? defaultControls().extend([
            new ScaleLine({ units: 'metric' }),
            new ZoomSlider(),
          ])
        : [],
    });

    // Handle map move
    map.on('moveend', () => {
      const view = map.getView();
      const newCenter = toLonLat(view.getCenter()!) as [number, number];
      const newZoom = view.getZoom()!;
      setViewport(newCenter, newZoom);
      onMapMove?.(newCenter, newZoom);
    });

    // Handle click
    map.on('click', (evt) => {
      const feature = map.forEachFeatureAtPixel(evt.pixel, (f) => f) as Feature<Geometry> | undefined;
      if (feature) {
        const props = feature.getProperties();
        if (props.parcel) {
          const parcel = props.parcel as Parcel;
          setSelectedParcel(parcel);
          overlay.setPosition(evt.coordinate);
          onParcelClick?.(parcel);
        }
      } else {
        setSelectedParcel(null);
        overlay.setPosition(undefined);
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

  // Update basemap
  useEffect(() => {
    if (!mapInstanceRef.current || !selectedBasemap) return;

    const map = mapInstanceRef.current;
    const layers = map.getLayers();

    // Remove old basemap layer
    const basemapLayer = layers.item(0);
    if (basemapLayer) {
      layers.removeAt(0);
    }

    // Add new basemap layer
    const newBasemapLayer = createBasemapLayer(selectedBasemap);
    layers.insertAt(0, newBasemapLayer);
  }, [selectedBasemap]);

  // Update parcels layer
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    const map = mapInstanceRef.current;
    const layers = map.getLayers();

    // Remove existing parcel layers
    layers.getArray()
      .filter((l) => l.get('name') === 'parcels')
      .forEach((l) => map.removeLayer(l));

    if (parcels.length === 0) return;

    // Create GeoJSON features from parcels
    const features = parcels
      .filter((p) => p.geometry)
      .map((parcel) => {
        const feature = new GeoJSON().readFeature(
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
        return feature;
      });

    const vectorSource = new VectorSource({ features });
    const vectorLayer = new VectorLayer({
      source: vectorSource,
      style: (feature) => getParcelStyle(feature.get('parcel')),
    });
    vectorLayer.set('name', 'parcels');

    map.addLayer(vectorLayer);

    // Fit to parcels extent if available
    if (features.length > 0) {
      const extent = vectorSource.getExtent();
      map.getView().fit(extent, { padding: [50, 50, 50, 50], maxZoom: 15 });
    }
  }, [parcels]);

  // Update view when center/zoom changes
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const view = mapInstanceRef.current.getView();
    view.animate({
      center: fromLonLat(center),
      zoom: zoom,
      duration: 300,
    });
  }, [center, zoom]);

  return (
    <div className={`relative w-full h-full ${className}`}>
      <div ref={mapRef} className="w-full h-full" />

      {/* Popup */}
      <div ref={popupRef} className="absolute">
        {selectedParcel && (
          <div className="bg-card border border-border rounded-lg shadow-lg p-3 min-w-[200px] -translate-x-1/2 -translate-y-full -mt-2">
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-full">
              <div className="w-3 h-3 bg-card border-r border-b border-border transform rotate-45 -mt-1.5" />
            </div>
            <h4 className="font-semibold text-foreground">{selectedParcel.name}</h4>
            <p className="text-sm text-muted-foreground">{selectedParcel.code}</p>
            <div className="mt-2 space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Area:</span>
                <span className="font-medium">{selectedParcel.area} ha</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Health:</span>
                <span className={`font-medium ${getHealthColor(selectedParcel.healthScore)}`}>
                  {selectedParcel.healthScore}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Farmer:</span>
                <span className="font-medium">{selectedParcel.farmerName}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Helper functions
function createBasemapLayer(basemap: Basemap): TileLayer<OSM | XYZ> {
  if (basemap.type === 'OSM') {
    return new TileLayer({ source: new OSM() });
  }
  return new TileLayer({
    source: new XYZ({ url: basemap.url }),
  });
}

function getParcelStyle(parcel: Parcel): Style {
  const healthScore = parcel.healthScore || 0;
  let fillColor: string;

  if (healthScore >= 75) {
    fillColor = 'rgba(34, 197, 94, 0.3)'; // Green
  } else if (healthScore >= 50) {
    fillColor = 'rgba(234, 179, 8, 0.3)'; // Yellow
  } else {
    fillColor = 'rgba(239, 68, 68, 0.3)'; // Red
  }

  return new Style({
    fill: new Fill({ color: fillColor }),
    stroke: new Stroke({
      color: healthScore >= 75 ? '#22c55e' : healthScore >= 50 ? '#eab308' : '#ef4444',
      width: 2,
    }),
  });
}

function getHealthColor(score: number): string {
  if (score >= 75) return 'text-success';
  if (score >= 50) return 'text-warning';
  return 'text-destructive';
}

export default MapContainer;
