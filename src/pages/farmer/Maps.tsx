import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Layers, Map as MapIcon } from 'lucide-react';

const FarmerMaps = () => {
  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
      {/* Map Header */}
      <div className="p-4 flex items-center justify-between bg-card border-b border-border">
        <h1 className="text-lg font-semibold text-foreground">Farm Map</h1>
        <Button variant="outline" size="sm">
          <Layers className="w-4 h-4 mr-2" />
          Layers
        </Button>
      </div>

      {/* Map Container */}
      <div className="flex-1 relative bg-muted">
        <div className="absolute inset-0 flex items-center justify-center">
          <Card className="max-w-sm">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <MapIcon className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Interactive Map</h3>
              <p className="text-sm text-muted-foreground">
                Your fields with health indicators, moisture levels, and alerts will be displayed here.
              </p>
            </CardContent>
          </Card>
        </div>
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
