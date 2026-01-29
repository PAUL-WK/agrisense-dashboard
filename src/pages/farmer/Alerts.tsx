import { useState } from 'react';
import { Check, MapPin, Download, ChevronDown, ChevronUp } from 'lucide-react';
import { AlertSeverityBadge } from '@/components/shared';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

// Mock data
const mockAlerts = [
  {
    id: '1',
    title: 'Water stress detected',
    field: 'Riverside Plot',
    severity: 'CRITICAL' as const,
    status: 'ACTIVE',
    time: '2 hours ago',
    diagnosis: 'Soil moisture levels have dropped below 30% in the northeast section. This is likely due to recent high temperatures and insufficient irrigation coverage.',
    prescription: '1. Increase irrigation frequency to twice daily\n2. Apply mulching to retain soil moisture\n3. Consider installing drip irrigation for efficient water use',
    economicImpact: 'If unaddressed, estimated yield loss of 15-20% for the affected area (approximately 3 tonnes).',
  },
  {
    id: '2',
    title: 'Pest activity detected',
    field: 'Valley Block A',
    severity: 'WARNING' as const,
    status: 'ACTIVE',
    time: '5 hours ago',
    diagnosis: 'Early signs of stem borer infestation detected through spectral analysis. Affected area is approximately 0.5 hectares.',
    prescription: '1. Apply recommended pesticide (see dosage guide)\n2. Remove and destroy affected stalks\n3. Set up pheromone traps for monitoring',
    economicImpact: 'Early intervention can prevent spread. Potential savings of 50,000 KES in crop loss.',
  },
  {
    id: '3',
    title: 'Optimal harvest window',
    field: 'Sunrise Field',
    severity: 'INFO' as const,
    status: 'ACTIVE',
    time: '1 day ago',
    diagnosis: 'Sugar content (Brix) has reached optimal levels of 18.5%. The field is ready for harvest.',
    prescription: '1. Schedule harvest within the next 2-3 weeks\n2. Coordinate with mill for transport\n3. Prepare field for next planting cycle',
    economicImpact: 'Harvesting within the optimal window can increase sugar recovery by 5-8%.',
  },
  {
    id: '4',
    title: 'Nutrient deficiency resolved',
    field: 'Hilltop Farm',
    severity: 'INFO' as const,
    status: 'RESOLVED',
    time: '3 days ago',
    diagnosis: 'Nitrogen levels have returned to normal following fertilizer application.',
    prescription: 'Continue with regular fertilization schedule.',
    economicImpact: 'Expected yield improvement of 10%.',
  },
];

const FarmerAlerts = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredAlerts = mockAlerts.filter((alert) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'resolved') return alert.status === 'RESOLVED';
    return alert.severity.toLowerCase() === activeTab;
  });

  const alertCounts = {
    all: mockAlerts.length,
    critical: mockAlerts.filter((a) => a.severity === 'CRITICAL').length,
    warning: mockAlerts.filter((a) => a.severity === 'WARNING').length,
    resolved: mockAlerts.filter((a) => a.status === 'RESOLVED').length,
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <h1 className="text-xl font-bold text-foreground">Alerts</h1>

      {/* Stats Chips */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <div className="flex-shrink-0 px-3 py-1.5 rounded-full bg-destructive/10 text-destructive text-sm font-medium">
          {alertCounts.critical} Critical
        </div>
        <div className="flex-shrink-0 px-3 py-1.5 rounded-full bg-warning/10 text-warning text-sm font-medium">
          {alertCounts.warning} Warning
        </div>
        <div className="flex-shrink-0 px-3 py-1.5 rounded-full bg-success/10 text-success text-sm font-medium">
          {alertCounts.resolved} Resolved
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="critical">Critical</TabsTrigger>
          <TabsTrigger value="warning">Warning</TabsTrigger>
          <TabsTrigger value="resolved">Resolved</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Alert Cards */}
      <div className="space-y-3">
        {filteredAlerts.map((alert) => {
          const isExpanded = expandedId === alert.id;

          return (
            <Collapsible key={alert.id} open={isExpanded} onOpenChange={() => setExpandedId(isExpanded ? null : alert.id)}>
              <Card className={alert.status === 'RESOLVED' ? 'opacity-60' : ''}>
                <CollapsibleTrigger asChild>
                  <CardContent className="p-4 cursor-pointer">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <AlertSeverityBadge severity={alert.severity} />
                          <span className="text-xs text-muted-foreground">{alert.time}</span>
                        </div>
                        <h3 className="font-semibold text-foreground">{alert.title}</h3>
                        <p className="text-sm text-muted-foreground">{alert.field}</p>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                      )}
                    </div>
                  </CardContent>
                </CollapsibleTrigger>

                <CollapsibleContent>
                  <div className="px-4 pb-4 space-y-4 border-t border-border pt-4">
                    {/* Diagnosis */}
                    <div>
                      <h4 className="text-sm font-semibold text-foreground mb-1">Diagnosis</h4>
                      <p className="text-sm text-muted-foreground">{alert.diagnosis}</p>
                    </div>

                    {/* Prescription */}
                    <div>
                      <h4 className="text-sm font-semibold text-foreground mb-1">Recommended Actions</h4>
                      <pre className="text-sm text-muted-foreground whitespace-pre-wrap font-sans">{alert.prescription}</pre>
                    </div>

                    {/* Economic Impact */}
                    <div className="p-3 rounded-lg bg-muted">
                      <h4 className="text-sm font-semibold text-foreground mb-1">Economic Impact</h4>
                      <p className="text-sm text-muted-foreground">{alert.economicImpact}</p>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      {alert.status !== 'RESOLVED' && (
                        <Button size="sm" className="flex-1">
                          <Check className="w-4 h-4 mr-1" />
                          Mark Done
                        </Button>
                      )}
                      <Button variant="outline" size="sm">
                        <MapPin className="w-4 h-4 mr-1" />
                        View Map
                      </Button>
                      <Button variant="outline" size="sm">
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CollapsibleContent>
              </Card>
            </Collapsible>
          );
        })}
      </div>
    </div>
  );
};

export default FarmerAlerts;
