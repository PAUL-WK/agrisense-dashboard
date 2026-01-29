import { useEffect, useState } from 'react';
import { Plus, Settings, Download } from 'lucide-react';
import { PageHeader } from '@/components/shared';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { MapContainer, LayerPanel, BasemapSwitcher } from '@/components/maps';
import { useMapStore } from '@/stores/mapStore';
import { Parcel } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { parcelService } from '@/services/parcelService';

const InstitutionMaps = () => {
  const { toast } = useToast();
  const { loadBasemaps } = useMapStore();
  const [allParcels, setAllParcels] = useState<Parcel[]>([]);
  const [selectedParcel, setSelectedParcel] = useState<Parcel | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadBasemaps();
    // Fetch ALL parcels for the map (with larger page size)
    const fetchAllParcels = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // Fetch with large page size to get all parcels
        const response = await parcelService.getAll(0, 1000);
        setAllParcels(response.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch parcels');
      } finally {
        setIsLoading(false);
      }
    };
    fetchAllParcels();
  }, [loadBasemaps]);

  useEffect(() => {
    if (error) {
      toast({
        title: 'Error',
        description: error,
        variant: 'destructive',
      });
    }
  }, [error, toast]);

  const handleParcelClick = (parcel: Parcel) => {
    setSelectedParcel(parcel);
    toast({
      title: parcel.name,
      description: `${parcel.area} ha - Health: ${parcel.healthScore}%`,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Maps"
        description="Geographic visualization and analysis"
      >
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Create Map
          </Button>
        </div>
      </PageHeader>

      <Card className="overflow-hidden">
        <CardContent className="p-0 relative">
          {isLoading ? (
            <div className="h-[600px] flex items-center justify-center bg-muted">
              <div className="text-center space-y-4">
                <Skeleton className="h-12 w-12 rounded-full mx-auto" />
                <Skeleton className="h-4 w-32 mx-auto" />
              </div>
            </div>
          ) : (
            <div className="h-[600px] relative">
              <MapContainer
                parcels={allParcels}
                onParcelClick={handleParcelClick}
                showControls={true}
              />
              <LayerPanel className="absolute top-4 right-4" />
              <BasemapSwitcher className="absolute bottom-4 right-4" />

              {/* Map Legend */}
              <div className="absolute bottom-4 left-4 bg-card/95 backdrop-blur-sm rounded-lg shadow-lg p-3 z-10">
                <h4 className="text-xs font-semibold text-foreground mb-2">Health Status</h4>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-4 h-4 rounded bg-success/30 border-2 border-success" />
                    <span className="text-muted-foreground">Healthy (75%+)</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-4 h-4 rounded bg-warning/30 border-2 border-warning" />
                    <span className="text-muted-foreground">At Risk (50-74%)</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-4 h-4 rounded bg-destructive/30 border-2 border-destructive" />
                    <span className="text-muted-foreground">Critical (&lt;50%)</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Selected Parcel Details */}
      {selectedParcel && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold">{selectedParcel.name}</h3>
                <p className="text-sm text-muted-foreground">{selectedParcel.code} - {selectedParcel.farmerName}</p>
              </div>
              <Button variant="outline" size="sm">
                <Settings className="w-4 h-4 mr-2" />
                View Details
              </Button>
            </div>
            <div className="grid grid-cols-4 gap-4 mt-4">
              <div>
                <p className="text-sm text-muted-foreground">Area</p>
                <p className="font-semibold">{selectedParcel.area} ha</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Health Score</p>
                <p className="font-semibold">{selectedParcel.healthScore}%</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Variety</p>
                <p className="font-semibold">{selectedParcel.variety}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <p className="font-semibold">{selectedParcel.status}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default InstitutionMaps;
