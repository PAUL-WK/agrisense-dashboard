import { useEffect, useState } from 'react';
import { Lightbulb, Droplets, Leaf, Bug, Wheat, ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { PageHeader } from '@/components/shared';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useAnalyticsStore } from '@/stores/analyticsStore';
import { Recommendation } from '@/types';
import { useToast } from '@/hooks/use-toast';

// Mock recommendations based on the 20 parcels in the system
const mockRecommendations: Recommendation[] = [
  {
    id: '1',
    category: 'IRRIGATION',
    priority: 'HIGH',
    title: 'Increase irrigation in Western Zone',
    description: 'Satellite imagery shows soil moisture levels dropping below optimal thresholds in parcels PRC000026 and PRC000119. Immediate action recommended.',
    affectedParcels: ['PRC000026', 'PRC000119', 'PRC000078'],
    expectedBenefit: 'Prevent 15-20% yield loss in affected areas',
    scientificBasis: 'Based on NDWI analysis and soil moisture sensor data',
    steps: ['Increase irrigation frequency to twice daily', 'Monitor soil moisture levels', 'Install drip irrigation for efficient water use'],
    costBenefit: { cost: 15000, benefit: 75000 },
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    category: 'FERTILIZER',
    priority: 'MEDIUM',
    title: 'Nitrogen supplementation needed',
    description: 'Spectral analysis indicates nitrogen deficiency in 5 parcels. Recommended application of urea fertilizer.',
    affectedParcels: ['PRC000025', 'PRC000057', 'PRC000141', 'PRC000146', 'PRC000070'],
    expectedBenefit: 'Estimated 10% yield improvement',
    scientificBasis: 'NDVI analysis showing yellowing patterns consistent with N deficiency',
    steps: ['Apply 25kg/ha urea', 'Schedule follow-up soil test in 2 weeks'],
    costBenefit: { cost: 12000, benefit: 60000 },
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    category: 'PEST_MANAGEMENT',
    priority: 'HIGH',
    title: 'Stem borer outbreak risk',
    description: 'Weather conditions favor stem borer proliferation. Preventive measures recommended for at-risk parcels in Mumias area.',
    affectedParcels: ['PRC000003', 'PRC000010', 'PRC000137'],
    expectedBenefit: 'Prevent potential 30% crop damage',
    scientificBasis: 'Based on pest prediction model and historical outbreak data',
    steps: ['Apply recommended insecticide', 'Set up pheromone traps', 'Schedule weekly monitoring'],
    costBenefit: { cost: 8000, benefit: 45000 },
    createdAt: new Date().toISOString(),
  },
  {
    id: '4',
    category: 'HARVESTING',
    priority: 'MEDIUM',
    title: 'Optimal harvest window approaching',
    description: '4 parcels have reached optimal sugar content levels. Schedule harvest within the next 2-3 weeks for best results.',
    affectedParcels: ['PRC000024', 'PRC000060', 'PRC000101', 'PRC000131'],
    expectedBenefit: 'Maximize sugar recovery by 5-8%',
    scientificBasis: 'Brix readings average 18.5% across affected parcels',
    steps: ['Coordinate with mill for transport', 'Prepare harvest schedule', 'Arrange labor and equipment'],
    createdAt: new Date().toISOString(),
  },
];

const InstitutionRecommendations = () => {
  const { toast } = useToast();
  const { recommendations, isLoading, error, fetchRecommendations } = useAnalyticsStore();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  useEffect(() => {
    if (error) {
      toast({
        title: 'Error',
        description: error,
        variant: 'destructive',
      });
    }
  }, [error, toast]);

  // Use mock data if no recommendations from API
  const displayRecommendations = recommendations.length > 0 ? recommendations : mockRecommendations;

  const getCategoryIcon = (category: Recommendation['category']) => {
    switch (category) {
      case 'IRRIGATION':
        return <Droplets className="w-5 h-5" />;
      case 'FERTILIZER':
        return <Leaf className="w-5 h-5" />;
      case 'PEST_MANAGEMENT':
        return <Bug className="w-5 h-5" />;
      case 'HARVESTING':
        return <Wheat className="w-5 h-5" />;
      default:
        return <Lightbulb className="w-5 h-5" />;
    }
  };

  const getCategoryColor = (category: Recommendation['category']) => {
    switch (category) {
      case 'IRRIGATION':
        return 'bg-info/10 text-info';
      case 'FERTILIZER':
        return 'bg-success/10 text-success';
      case 'PEST_MANAGEMENT':
        return 'bg-warning/10 text-warning';
      case 'HARVESTING':
        return 'bg-primary/10 text-primary';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getPriorityColor = (priority: Recommendation['priority']) => {
    switch (priority) {
      case 'HIGH':
        return 'bg-destructive text-destructive-foreground';
      case 'MEDIUM':
        return 'bg-warning text-warning-foreground';
      case 'LOW':
        return 'bg-success text-success-foreground';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const formatCurrency = (value: number) => {
    return `KES ${value.toLocaleString()}`;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Recommendations"
        description="Data-driven insights and actionable recommendations for your operations"
      >
        <Button variant="outline">
          <Lightbulb className="w-4 h-4 mr-2" />
          Generate New
        </Button>
      </PageHeader>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-foreground">{displayRecommendations.length}</p>
            <p className="text-sm text-muted-foreground">Active Recommendations</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-destructive">
              {displayRecommendations.filter(r => r.priority === 'HIGH').length}
            </p>
            <p className="text-sm text-muted-foreground">High Priority</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-foreground">
              {displayRecommendations.reduce((acc, r) => acc + r.affectedParcels.length, 0)}
            </p>
            <p className="text-sm text-muted-foreground">Parcels Affected</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-success">
              {formatCurrency(displayRecommendations.reduce((acc, r) => acc + (r.costBenefit?.benefit || 0), 0))}
            </p>
            <p className="text-sm text-muted-foreground">Potential Savings</p>
          </CardContent>
        </Card>
      </div>

      {/* Recommendations List */}
      <div className="space-y-4">
        {isLoading ? (
          [...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-full mb-4" />
                <Skeleton className="h-10 w-1/4" />
              </CardContent>
            </Card>
          ))
        ) : (
          displayRecommendations.map((rec) => {
            const isExpanded = expandedId === rec.id;

            return (
              <Collapsible
                key={rec.id}
                open={isExpanded}
                onOpenChange={() => setExpandedId(isExpanded ? null : rec.id)}
              >
                <Card>
                  <CollapsibleTrigger asChild>
                    <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
                      <div className="flex items-start gap-4">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getCategoryColor(rec.category)}`}>
                          {getCategoryIcon(rec.category)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge className={getPriorityColor(rec.priority)}>
                              {rec.priority}
                            </Badge>
                            <Badge variant="outline" className="capitalize">
                              {rec.category.toLowerCase().replace('_', ' ')}
                            </Badge>
                          </div>
                          <CardTitle className="text-lg">{rec.title}</CardTitle>
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {rec.description}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">
                            {rec.affectedParcels.length} parcels
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="w-5 h-5 text-muted-foreground" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-muted-foreground" />
                          )}
                        </div>
                      </div>
                    </CardHeader>
                  </CollapsibleTrigger>

                  <CollapsibleContent>
                    <CardContent className="pt-0 space-y-4">
                      <div className="border-t pt-4">
                        <h4 className="text-sm font-semibold mb-2">Expected Benefit</h4>
                        <p className="text-sm text-muted-foreground">{rec.expectedBenefit}</p>
                      </div>

                      {rec.scientificBasis && (
                        <div>
                          <h4 className="text-sm font-semibold mb-2">Scientific Basis</h4>
                          <p className="text-sm text-muted-foreground">{rec.scientificBasis}</p>
                        </div>
                      )}

                      {rec.steps && rec.steps.length > 0 && (
                        <div>
                          <h4 className="text-sm font-semibold mb-2">Recommended Steps</h4>
                          <ol className="list-decimal list-inside space-y-1">
                            {rec.steps.map((step, i) => (
                              <li key={i} className="text-sm text-muted-foreground">{step}</li>
                            ))}
                          </ol>
                        </div>
                      )}

                      {rec.costBenefit && (
                        <div className="flex gap-4 p-3 rounded-lg bg-muted">
                          <div className="flex-1">
                            <p className="text-xs text-muted-foreground">Estimated Cost</p>
                            <p className="text-sm font-semibold text-foreground">{formatCurrency(rec.costBenefit.cost)}</p>
                          </div>
                          <div className="flex-1">
                            <p className="text-xs text-muted-foreground">Potential Benefit</p>
                            <p className="text-sm font-semibold text-success">{formatCurrency(rec.costBenefit.benefit)}</p>
                          </div>
                          <div className="flex-1">
                            <p className="text-xs text-muted-foreground">ROI</p>
                            <p className="text-sm font-semibold text-foreground">
                              {Math.round((rec.costBenefit.benefit / rec.costBenefit.cost - 1) * 100)}%
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-2">
                        <p className="text-xs text-muted-foreground">
                          Affected: {rec.affectedParcels.join(', ')}
                        </p>
                        <Button>
                          Take Action
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      </div>
                    </CardContent>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            );
          })
        )}
      </div>
    </div>
  );
};

export default InstitutionRecommendations;
