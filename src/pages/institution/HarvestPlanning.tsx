import { useState } from 'react';
import {
  Calendar,
  Plus,
  Route,
  Download,
  Truck,
  Users,
  LandPlot,
  Package,
  Eye,
  Edit,
  Clock,
  CheckCircle,
  Map,
  Printer,
  ClipboardList,
  TrendingUp,
} from 'lucide-react';
import { PageHeader, KPICard, StatusBadge } from '@/components/shared';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Mock KPI data
const harvestKPIs = [
  {
    title: 'Farmers Ready',
    value: '485',
    icon: Users,
    trend: { value: 12, isPositive: true },
    subtitle: 'Ready for harvest',
  },
  {
    title: 'Harvestable Area',
    value: '8,450',
    unit: 'ha',
    icon: LandPlot,
    trend: { value: 8, isPositive: true },
    subtitle: 'Total hectares',
  },
  {
    title: 'Predicted Yield',
    value: '634,500',
    unit: 't',
    icon: Package,
    trend: { value: 5, isPositive: true },
    subtitle: 'Estimated tonnes',
  },
  {
    title: 'Transport Required',
    value: '146',
    icon: Truck,
    subtitle: 'Truck units needed',
  },
];

// Mock timeline data
const timelineData = [
  { month: "Dec '25", farmers: 312, hectares: 2450, tonnes: 183750, percentage: 35, color: 'bg-green-500' },
  { month: "Jan '26", farmers: 428, hectares: 3200, tonnes: 240000, percentage: 45, color: 'bg-blue-500' },
  { month: "Feb '26", farmers: 507, hectares: 2800, tonnes: 210000, percentage: 30, color: 'bg-purple-500' },
];

// Mock schedule data
const scheduleData = [
  { id: '1', week: 'Dec 1 - 7', farmers: 45, tonnes: 12400, trucks: 28, status: 'scheduled', type: 'current' },
  { id: '2', week: 'Dec 8 - 14', farmers: 52, tonnes: 14200, trucks: 32, status: 'planning', type: 'upcoming' },
  { id: '3', week: 'Dec 15 - 21', farmers: 61, tonnes: 16800, trucks: 38, status: 'planning', type: 'upcoming' },
  { id: '4', week: 'Dec 22 - 31', farmers: 78, tonnes: 21500, trucks: 48, status: 'pending', type: 'planned' },
];

// Quick stats data
const weekProgress = {
  completed: 32,
  total: 45,
  tonnesCollected: 8840,
  truckTrips: 156,
};

const logistics = {
  availableTrucks: 42,
  inTransit: 18,
  avgTripTime: '2.4 hrs',
};

const HarvestPlanning = () => {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const getWeekBadgeStyle = (type: string) => {
    switch (type) {
      case 'current':
        return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'upcoming':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'scheduled':
        return { status: 'success' as const, label: 'Scheduled' };
      case 'planning':
        return { status: 'warning' as const, label: 'Planning' };
      default:
        return { status: 'neutral' as const, label: 'Pending' };
    }
  };

  const getActionButton = (status: string) => {
    switch (status) {
      case 'scheduled':
        return { icon: Eye, label: 'View' };
      case 'planning':
        return { icon: Edit, label: 'Edit' };
      default:
        return { icon: Clock, label: 'Schedule' };
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Harvest Planning"
        description="Plan and optimize harvest schedules across all registered farmers"
      >
        <div className="flex gap-3">
          <Button variant="outline">
            <Route className="w-4 h-4 mr-2" />
            Auto-Optimize Route
          </Button>
          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Create Schedule
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Harvest Schedule</DialogTitle>
                <DialogDescription>
                  Create a new harvest schedule for a specific week.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="startDate">Start Date</Label>
                    <Input id="startDate" type="date" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="endDate">End Date</Label>
                    <Input id="endDate" type="date" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="zone">Harvest Zone</Label>
                  <Select>
                    <SelectTrigger id="zone">
                      <SelectValue placeholder="Select zone" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="zone-a">Zone A - North</SelectItem>
                      <SelectItem value="zone-b">Zone B - South</SelectItem>
                      <SelectItem value="zone-c">Zone C - East</SelectItem>
                      <SelectItem value="zone-d">Zone D - West</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="trucks">Assigned Trucks</Label>
                  <Input id="trucks" type="number" placeholder="Number of trucks" />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setCreateDialogOpen(false)}>
                  Create Schedule
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </PageHeader>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {harvestKPIs.map((kpi) => (
          <KPICard
            key={kpi.title}
            title={kpi.title}
            value={kpi.value}
            unit={kpi.unit}
            icon={kpi.icon}
            trend={kpi.trend}
            subtitle={kpi.subtitle}
          />
        ))}
      </div>

      {/* Harvest Readiness Timeline */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Harvest Readiness Timeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {timelineData.map((item) => (
              <div key={item.month} className="flex items-center gap-4">
                <div className="w-20 text-sm font-semibold text-foreground">{item.month}</div>
                <div className="flex-1 flex items-center gap-3">
                  <div className="flex-1 h-10 bg-muted rounded-lg overflow-hidden">
                    <div
                      className={`h-full ${item.color} flex items-center px-4 text-white text-sm font-medium rounded-lg`}
                      style={{ width: `${item.percentage}%` }}
                    >
                      {item.farmers} farmers
                    </div>
                  </div>
                  <div className="w-48 text-sm text-muted-foreground">
                    {item.hectares.toLocaleString()} ha | {item.tonnes.toLocaleString()} t
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Harvest Schedule Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              Harvest Schedule - December 2025
            </CardTitle>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export Calendar
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Week</TableHead>
                <TableHead>Farmers</TableHead>
                <TableHead>Est. Tonnes</TableHead>
                <TableHead>Transport Units</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {scheduleData.map((row) => {
                const statusConfig = getStatusConfig(row.status);
                const actionConfig = getActionButton(row.status);
                const ActionIcon = actionConfig.icon;
                return (
                  <TableRow key={row.id}>
                    <TableCell>
                      <span className={`inline-block px-3 py-1.5 rounded-lg text-sm font-medium ${getWeekBadgeStyle(row.type)}`}>
                        {row.week}
                      </span>
                    </TableCell>
                    <TableCell>{row.farmers} farmers</TableCell>
                    <TableCell>{row.tonnes.toLocaleString()} t</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Truck className="w-4 h-4" />
                        {row.trucks} trucks
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={statusConfig.status} label={statusConfig.label} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm">
                        <ActionIcon className="w-4 h-4 mr-2" />
                        {actionConfig.label}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Map and Quick Stats Grid */}
      <div className="grid lg:grid-cols-5 gap-6">
        {/* Harvest Map */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Map className="w-5 h-5 text-primary" />
              Harvest Map View
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="h-[400px] bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/20 dark:to-green-900/20 relative overflow-hidden">
              {/* Map placeholder */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center text-green-600 dark:text-green-400">
                  <Map className="w-16 h-16 mx-auto opacity-50" />
                  <p className="mt-2 text-sm">Interactive harvest map with optimized routes</p>
                </div>
              </div>

              {/* Legend */}
              <div className="absolute bottom-4 left-4 bg-card p-4 rounded-xl shadow-lg border">
                <p className="text-xs font-semibold text-foreground mb-3">Harvest Readiness</p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="w-4 h-4 rounded bg-green-500" />
                    <span className="text-muted-foreground">Ready Now (45 farmers)</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="w-4 h-4 rounded bg-yellow-500" />
                    <span className="text-muted-foreground">Next 30 Days (128 farmers)</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="w-4 h-4 rounded bg-blue-400" />
                    <span className="text-muted-foreground">Next 60 Days (312 farmers)</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Quick Stats
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* This Week's Progress */}
            <div className="bg-muted/50 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <span className="font-semibold text-sm">This Week's Progress</span>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Completed Harvests</span>
                  <span className="font-semibold text-green-600 dark:text-green-400">
                    {weekProgress.completed} / {weekProgress.total}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tonnes Collected</span>
                  <span className="font-semibold">{weekProgress.tonnesCollected.toLocaleString()} t</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Truck Trips Made</span>
                  <span className="font-semibold">{weekProgress.truckTrips}</span>
                </div>
              </div>
            </div>

            {/* Logistics Overview */}
            <div className="bg-muted/50 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                  <Truck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <span className="font-semibold text-sm">Logistics Overview</span>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Available Trucks</span>
                  <span className="font-semibold">{logistics.availableTrucks}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">In Transit</span>
                  <span className="font-semibold">{logistics.inTransit}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Avg. Trip Time</span>
                  <span className="font-semibold">{logistics.avgTripTime}</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" className="w-full">
                <ClipboardList className="w-4 h-4 mr-2" />
                All Farmers
              </Button>
              <Button variant="outline" className="w-full">
                <Printer className="w-4 h-4 mr-2" />
                Print Schedule
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default HarvestPlanning;
