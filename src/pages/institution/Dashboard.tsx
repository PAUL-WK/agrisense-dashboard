import { Users, LandPlot, TrendingUp, AlertTriangle, Wheat } from 'lucide-react';
import { PageHeader, KPICard } from '@/components/shared';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

// Mock data for charts
const harvestTimelineData = [
  { month: 'Jan', harvested: 45, planned: 60 },
  { month: 'Feb', harvested: 52, planned: 55 },
  { month: 'Mar', harvested: 78, planned: 80 },
  { month: 'Apr', harvested: 0, planned: 70 },
  { month: 'May', harvested: 0, planned: 85 },
  { month: 'Jun', harvested: 0, planned: 90 },
];

const alertDistributionData = [
  { name: 'Critical', value: 12, color: 'hsl(var(--destructive))' },
  { name: 'Warning', value: 28, color: 'hsl(var(--warning))' },
  { name: 'Normal', value: 160, color: 'hsl(var(--success))' },
];

const yieldDistributionData = [
  { range: '<60 t/ha', count: 15 },
  { range: '60-80', count: 45 },
  { range: '80-100', count: 78 },
  { range: '100-120', count: 42 },
  { range: '>120', count: 20 },
];

const InstitutionDashboard = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Overview of your agricultural operations"
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <KPICard
          title="Contracted Farmers"
          value={248}
          change={12}
          changeLabel="vs last season"
          icon={Users}
          iconColor="primary"
        />
        <KPICard
          title="Total Hectarage"
          value="4,820"
          unit="ha"
          change={8}
          changeLabel="vs last season"
          icon={LandPlot}
          iconColor="success"
        />
        <KPICard
          title="Predicted Yield"
          value="425K"
          unit="tonnes"
          change={5}
          changeLabel="vs last season"
          icon={TrendingUp}
          iconColor="info"
        />
        <KPICard
          title="At-Risk Contracts"
          value={18}
          change={-3}
          changeLabel="vs last month"
          icon={AlertTriangle}
          iconColor="warning"
        />
        <KPICard
          title="Harvest Ready"
          value={42}
          unit="parcels"
          change={15}
          changeLabel="this week"
          icon={Wheat}
          iconColor="success"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Harvest Timeline */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Harvest Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={harvestTimelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="harvested" name="Harvested" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="planned" name="Planned" fill="hsl(var(--muted))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Alert Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Alert Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={alertDistributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {alertDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Yield Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Yield Distribution by Bracket</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={yieldDistributionData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis dataKey="range" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} width={80} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                }}
              />
              <Bar dataKey="count" name="Parcels" fill="hsl(var(--success))" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};

export default InstitutionDashboard;
