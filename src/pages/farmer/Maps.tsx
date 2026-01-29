import { useEffect, useState } from 'react';
import { Layers } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { MapContainer, BasemapSwitcher } from '@/components/maps';
import { useMapStore } from '@/stores/mapStore';
import { useParcelStore } from '@/stores/parcelStore';
import { useAuthStore } from '@/stores/authStore';
import { Parcel } from '@/types';
import { useToast } from '@/hooks/use-toast';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

const FarmerMaps = () => {
  const { toast } = useToast();
  const { user } = useAuthStore();
  const { loadBasemaps } = useMapStore();
  const { parcels, isLoading, error, fetchByFarmerId, fetchParcels } = useParcelStore();
  const [selectedParcel, setSelectedParcel] = useState<Parcel | null>(null);
  const [layerSheetOpen, setLayerSheetOpen] = useState(false);

  useEffect(() => {
    loadBasemaps();
    // Fetch parcels for current farmer or all if no farmer ID
    if (user?.id) {
      fetchByFarmerId(user.id);
    } else {
      fetchParcels(0);
    }
  }, [loadBasemaps, user?.id, fetchByFarmerId, fetchParcels]);

  useEffect(() => {
    if (error) {
      toast({
        title: 'Error loading fields',
        description: error,
        variant: 'destructive',
      });
    }
  }, [error, toast]);

  const handleParcelClick = (parcel: Parcel) => {
    setSelectedParcel(parcel);
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
      {/* Map Header */}
      <div className="p-4 flex items-center justify-between bg-card border-b border-border">
        <h1 className="text-lg font-semibold text-foreground">Farm Map</h1>
        <Sheet open={layerSheetOpen} onOpenChange={setLayerSheetOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm">
              <Layers className="w-4 h-4 mr-2" />
              Layers
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-72">
            <SheetHeader>
              <SheetTitle>Map Layers</SheetTitle>
            </SheetHeader>
            <div className="mt-4 space-y-4">
              <div className="space-y-3">
                <h4 className="text-sm font-medium">Visible Layers</h4>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded" />
                    <span className="text-sm">Field Boundaries</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded" />
                    <span className="text-sm">Health Indicators</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded" />
                    <span className="text-sm">Alert Markers</span>
                  </label>
                </div>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Map Container */}
      <div className="flex-1 relative">
        {isLoading ? (
          <div className="absolute inset-0 flex items-center justify-center bg-muted">
            <div className="text-center space-y-4">
              <Skeleton className="h-12 w-12 rounded-full mx-auto" />
              <Skeleton className="h-4 w-32 mx-auto" />
              <p className="text-sm text-muted-foreground">Loading your fields...</p>
            </div>
          </div>
        ) : (
          <>
            <MapContainer
              parcels={parcels}
              onParcelClick={handleParcelClick}
              showControls={true}
              className="h-full"
            />
            <BasemapSwitcher className="absolute top-4 right-4 z-10" />
          </>
        )}

        {/* Selected Parcel Card */}
        {selectedParcel && (
          <Card className="absolute bottom-20 left-4 right-4 z-10 shadow-lg">
            <CardContent className="p-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-foreground">{selectedParcel.name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedParcel.variety} - {selectedParcel.area} ha</p>
                </div>
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                  selectedParcel.healthScore >= 75 ? 'bg-success/10 text-success' :
                  selectedParcel.healthScore >= 50 ? 'bg-warning/10 text-warning' :
                  'bg-destructive/10 text-destructive'
                }`}>
                  {selectedParcel.healthScore}% Health
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 mt-3 pt-3 border-t">
                <div className="text-center">
                  <p className="text-xs text-muted-foreground">Status</p>
                  <p className="text-sm font-medium">{selectedParcel.status}</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-muted-foreground">County</p>
                  <p className="text-sm font-medium">{selectedParcel.county}</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-muted-foreground">Planted</p>
                  <p className="text-sm font-medium">
                    {selectedParcel.plantingDate ? new Date(selectedParcel.plantingDate).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Layer Legend (Fixed Bottom) */}
      <div className="p-4 bg-card border-t border-border">
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-success" />
            <span className="text-muted-foreground">Healthy</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-warning" />
            <span className="text-muted-foreground">Warning</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-destructive" />
            <span className="text-muted-foreground">Critical</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FarmerMaps;
