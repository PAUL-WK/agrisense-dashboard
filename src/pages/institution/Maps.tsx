import { PageHeader } from '@/components/shared';
import { Card, CardContent } from '@/components/ui/card';
import { Map as MapIcon } from 'lucide-react';

const InstitutionMaps = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Maps"
        description="Geographic visualization and analysis"
      />
      
      <Card className="min-h-[500px]">
        <CardContent className="flex items-center justify-center h-[500px]">
          <div className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <MapIcon className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">OpenLayers Map</h3>
            <p className="text-muted-foreground max-w-md">
              Interactive map with parcel boundaries, health indicators, and layer controls will be displayed here.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default InstitutionMaps;
