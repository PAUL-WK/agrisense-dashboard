import { LandPlot, TrendingUp, Bell, DollarSign, Plus, FileText, Lightbulb, ClipboardList } from 'lucide-react';
import { Link } from 'react-router-dom';
import { KPICard, AlertSeverityBadge } from '@/components/shared';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

// Mock alerts data
const recentAlerts = [
  { id: '1', title: 'Water stress detected in Field A', severity: 'CRITICAL' as const, time: '2 hours ago' },
  { id: '2', title: 'Pest activity in Block 3', severity: 'WARNING' as const, time: '5 hours ago' },
  { id: '3', title: 'Optimal harvest window approaching', severity: 'INFO' as const, time: '1 day ago' },
];

const quickActions = [
  { label: 'Register Field', icon: Plus, path: '/farmer/fields/new', color: 'bg-primary text-primary-foreground' },
  { label: 'Log Input', icon: ClipboardList, path: '/farmer/inputs', color: 'bg-info text-info-foreground' },
  { label: 'View Tips', icon: Lightbulb, path: '/farmer/recommendations', color: 'bg-warning text-warning-foreground' },
  { label: 'Get Report', icon: FileText, path: '/farmer/reports', color: 'bg-success text-success-foreground' },
];

const FarmerDashboard = () => {
  return (
    <div className="p-4 space-y-6">
      {/* Welcome Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Good morning, John!</h1>
        <p className="text-muted-foreground">Here's an overview of your farm</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3">
        <KPICard
          title="Total Area"
          value="45.2"
          unit="ha"
          icon={LandPlot}
          iconColor="primary"
        />
        <KPICard
          title="Predicted Yield"
          value="4,250"
          unit="tonnes"
          icon={TrendingUp}
          iconColor="success"
        />
        <KPICard
          title="Active Alerts"
          value={3}
          icon={Bell}
          iconColor="warning"
        />
        <KPICard
          title="Est. Revenue"
          value="2.1M"
          unit="KES"
          icon={DollarSign}
          iconColor="info"
        />
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.label}
                  to={action.path}
                  className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-muted transition-colors"
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${action.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-medium text-center text-foreground">{action.label}</span>
                </Link>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Recent Alerts */}
      <Card>
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Recent Alerts</CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/farmer/alerts">View all</Link>
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {recentAlerts.map((alert) => (
            <div
              key={alert.id}
              className="flex items-start gap-3 p-3 rounded-lg bg-muted/50"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">{alert.title}</p>
                <p className="text-xs text-muted-foreground mt-1">{alert.time}</p>
              </div>
              <AlertSeverityBadge severity={alert.severity} />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Map Preview Placeholder */}
      <Card>
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Your Fields</CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/farmer/maps">Full map</Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="h-48 bg-muted rounded-lg flex items-center justify-center">
            <p className="text-muted-foreground">Map preview will appear here</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FarmerDashboard;
