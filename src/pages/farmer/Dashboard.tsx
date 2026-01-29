import { useEffect } from 'react';
import { LandPlot, TrendingUp, Bell, DollarSign, Plus, FileText, Lightbulb, ClipboardList } from 'lucide-react';
import { Link } from 'react-router-dom';
import { KPICard, AlertSeverityBadge } from '@/components/shared';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthStore } from '@/stores/authStore';
import { useAnalyticsStore } from '@/stores/analyticsStore';
import { useAlertStore } from '@/stores/alertStore';

const quickActions = [
  { label: 'Register Field', icon: Plus, path: '/farmer/fields/new', color: 'bg-primary text-primary-foreground' },
  { label: 'Log Input', icon: ClipboardList, path: '/farmer/inputs', color: 'bg-info text-info-foreground' },
  { label: 'View Tips', icon: Lightbulb, path: '/farmer/more', color: 'bg-warning text-warning-foreground' },
  { label: 'Get Report', icon: FileText, path: '/farmer/more', color: 'bg-success text-success-foreground' },
];

const FarmerDashboard = () => {
  const { user } = useAuthStore();
  const { farmerKPIs, isLoading: kpisLoading, fetchFarmerKPIs } = useAnalyticsStore();
  const { alerts, isLoading: alertsLoading, fetchAlerts } = useAlertStore();

  useEffect(() => {
    fetchFarmerKPIs();
    fetchAlerts(0);
  }, [fetchFarmerKPIs, fetchAlerts]);

  // Use real data or fallback
  const kpis = farmerKPIs || {
    totalArea: 45.2,
    areaUnit: 'ha',
    predictedYield: 4250,
    yieldUnit: 'tonnes',
    activeAlerts: 3,
    estimatedRevenue: 2100000,
    currency: 'KES',
  };

  // Get recent alerts (max 3)
  const recentAlerts = alerts.slice(0, 3);

  // Fallback alerts if none from API
  const displayAlerts = recentAlerts.length > 0 ? recentAlerts.map(a => ({
    id: a.id,
    title: a.title,
    severity: a.severity,
    time: new Date(a.createdAt).toLocaleDateString(),
  })) : [
    { id: '1', title: 'Water stress detected in Field A', severity: 'CRITICAL' as const, time: '2 hours ago' },
    { id: '2', title: 'Pest activity in Block 3', severity: 'WARNING' as const, time: '5 hours ago' },
    { id: '3', title: 'Optimal harvest window approaching', severity: 'INFO' as const, time: '1 day ago' },
  ];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const formatCurrency = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
    return value.toString();
  };

  const isLoading = kpisLoading || alertsLoading;

  return (
    <div className="p-4 space-y-6">
      {/* Welcome Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          {getGreeting()}, {user?.firstName || 'Farmer'}!
        </h1>
        <p className="text-muted-foreground">Here's an overview of your farm</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3">
        {isLoading ? (
          <>
            {[...Array(4)].map((_, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <Skeleton className="h-4 w-20 mb-2" />
                  <Skeleton className="h-8 w-16" />
                </CardContent>
              </Card>
            ))}
          </>
        ) : (
          <>
            <KPICard
              title="Total Area"
              value={kpis.totalArea}
              unit={kpis.areaUnit}
              icon={LandPlot}
              iconColor="primary"
            />
            <KPICard
              title="Predicted Yield"
              value={kpis.predictedYield.toLocaleString()}
              unit={kpis.yieldUnit}
              icon={TrendingUp}
              iconColor="success"
            />
            <KPICard
              title="Active Alerts"
              value={kpis.activeAlerts}
              icon={Bell}
              iconColor="warning"
            />
            <KPICard
              title="Est. Revenue"
              value={formatCurrency(kpis.estimatedRevenue)}
              unit={kpis.currency}
              icon={DollarSign}
              iconColor="info"
            />
          </>
        )}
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
          {isLoading ? (
            <>
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                  <Skeleton className="h-16 w-full" />
                </div>
              ))}
            </>
          ) : displayAlerts.length === 0 ? (
            <div className="text-center py-6">
              <p className="text-muted-foreground">No alerts at this time</p>
            </div>
          ) : (
            displayAlerts.map((alert) => (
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
            ))
          )}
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
