import { useState } from 'react';
import { Plus, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { HealthScoreBadge } from '@/components/shared';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

// Mock data
const mockFields = [
  { id: '1', name: 'Sunrise Field', area: 12.5, variety: 'CO421', plantingDate: '2024-01-15', health: 92, yieldEst: 1000 },
  { id: '2', name: 'Valley Block A', area: 8.2, variety: 'KEN82-247', plantingDate: '2024-02-20', health: 78, yieldEst: 656 },
  { id: '3', name: 'Riverside Plot', area: 15.0, variety: 'CO421', plantingDate: '2023-11-10', health: 45, yieldEst: 900 },
  { id: '4', name: 'Hilltop Farm', area: 9.5, variety: 'N14', plantingDate: '2024-03-01', health: 88, yieldEst: 760 },
];

const stats = [
  { label: 'Total Fields', value: '4' },
  { label: 'Total Area', value: '45.2 ha' },
  { label: 'Avg Yield', value: '80 t/ha' },
  { label: 'Alerts', value: '3' },
];

const FarmerFields = () => {
  const [fields] = useState(mockFields);

  const getHealthColor = (score: number) => {
    if (score >= 75) return 'bg-success';
    if (score >= 50) return 'bg-warning';
    return 'bg-destructive';
  };

  return (
    <div className="p-4 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-foreground">My Fields</h1>
        <Button size="sm">
          <Plus className="w-4 h-4 mr-1" />
          Add Field
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2">
        {stats.map((stat) => (
          <Card key={stat.label} className="p-2">
            <CardContent className="p-0 text-center">
              <p className="text-lg font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Field Cards */}
      <div className="space-y-3">
        {fields.map((field) => (
          <Link key={field.id} to={`/farmer/fields/${field.id}`}>
            <Card className="hover:bg-muted/50 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-foreground">{field.name}</h3>
                    <p className="text-sm text-muted-foreground">{field.area} ha • {field.variety}</p>
                  </div>
                  <HealthScoreBadge score={field.health} />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Health</span>
                    <span className="font-medium">{field.health}%</span>
                  </div>
                  <Progress value={field.health} className={`h-2 ${getHealthColor(field.health)}`} />
                </div>

                <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
                  <div>
                    <p className="text-xs text-muted-foreground">Predicted Yield</p>
                    <p className="font-semibold text-foreground">{field.yieldEst.toLocaleString()} t</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default FarmerFields;
