import { Eye, EyeOff, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useMapStore } from '@/stores/mapStore';
import { MapLayer } from '@/types';

interface LayerPanelProps {
  className?: string;
}

export const LayerPanel = ({ className = '' }: LayerPanelProps) => {
  const { layers, layerPanelOpen, toggleLayerPanel, toggleLayerVisibility, setLayerOpacity } =
    useMapStore();

  if (!layerPanelOpen) {
    return (
      <Button
        variant="outline"
        size="icon"
        className={`absolute top-4 right-4 z-10 bg-card shadow-md ${className}`}
        onClick={toggleLayerPanel}
      >
        <Layers className="w-4 h-4" />
      </Button>
    );
  }

  // Default layers for display
  const displayLayers: (MapLayer | { id: string; name: string; visible: boolean; opacity: number })[] =
    layers.length > 0
      ? layers
      : [
          { id: 'parcels', name: 'Parcel Boundaries', visible: true, opacity: 1 },
          { id: 'health', name: 'Health Indicators', visible: true, opacity: 0.8 },
          { id: 'alerts', name: 'Alert Markers', visible: true, opacity: 1 },
        ];

  return (
    <Card className={`absolute top-4 right-4 z-10 w-72 shadow-lg ${className}`}>
      <CardHeader className="py-3 flex flex-row items-center justify-between">
        <CardTitle className="text-sm flex items-center gap-2">
          <Layers className="w-4 h-4" />
          Layers
        </CardTitle>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={toggleLayerPanel}>
          <EyeOff className="w-4 h-4" />
        </Button>
      </CardHeader>
      <Separator />
      <CardContent className="py-3 space-y-4">
        {displayLayers.map((layer) => (
          <div key={layer.id} className="space-y-2">
            <div className="flex items-center justify-between">
              <Label
                htmlFor={`layer-${layer.id}`}
                className="text-sm font-medium cursor-pointer flex items-center gap-2"
              >
                {layer.visible ? (
                  <Eye className="w-4 h-4 text-primary" />
                ) : (
                  <EyeOff className="w-4 h-4 text-muted-foreground" />
                )}
                {layer.name}
              </Label>
              <Switch
                id={`layer-${layer.id}`}
                checked={layer.visible}
                onCheckedChange={() => toggleLayerVisibility(layer.id)}
              />
            </div>
            {layer.visible && (
              <div className="flex items-center gap-3 pl-6">
                <span className="text-xs text-muted-foreground w-14">Opacity</span>
                <Slider
                  value={[layer.opacity * 100]}
                  min={0}
                  max={100}
                  step={10}
                  onValueChange={([value]) => setLayerOpacity(layer.id, value / 100)}
                  className="flex-1"
                />
                <span className="text-xs text-muted-foreground w-8">
                  {Math.round(layer.opacity * 100)}%
                </span>
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default LayerPanel;
