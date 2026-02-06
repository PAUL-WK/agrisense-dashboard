import { Download, Calendar, FileText, TrendingUp, Percent, DollarSign } from 'lucide-react';
import { PageHeader } from '@/components/shared';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

// Data based on 20 parcels in the system
const yieldHistoryData = [
  { year: '2021', yield: 980, target: 1000 },
  { year: '2022', yield: 1120, target: 1100 },
  { year: '2023', yield: 1250, target: 1200 },
  { year: '2024', yield: 1180, target: 1300 },
  { year: '2025', yield: 1350, target: 1400 },
];

// Season stats for 20 parcels (~16.5 ha total)
const seasonStats = [
  { label: 'Total Yield', value: '1,350', unit: 'tonnes', icon: TrendingUp, color: 'primary' },
  { label: 'Hectares Harvested', value: '16.5', unit: 'ha', icon: FileText, color: 'success' },
  { label: 'Success Rate', value: '92.5', unit: '%', icon: Percent, color: 'info' },
  { label: 'Average ROI', value: '28.4', unit: '%', icon: DollarSign, color: 'warning' },
];

const availableReports = [
  { id: '1', name: 'Season Summary Report', description: 'Comprehensive overview of the current season performance', type: 'SEASON_SUMMARY', status: 'READY' },
  { id: '2', name: 'Input Usage Analysis', description: 'Detailed breakdown of fertilizers, pesticides, and water usage', type: 'INPUT_USAGE', status: 'READY' },
  { id: '3', name: 'ROI Analysis Report', description: 'Return on investment analysis by region and farmer', type: 'ROI_ANALYSIS', status: 'READY' },
];

const Reports = () => {
  const getIconColor = (color: string) => {
    const colors: Record<string, string> = {
      primary: 'bg-primary/10 text-primary',
      success: 'bg-success/10 text-success',
      info: 'bg-info/10 text-info',
      warning: 'bg-warning/10 text-warning',
    };
    return colors[color] || colors.primary;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Analytics and reporting dashboard"
      >
        <Button>
          <Calendar className="w-4 h-4 mr-2" />
          Custom Report
        </Button>
      </PageHeader>

      {/* Season Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {seasonStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${getIconColor(stat.color)}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">
                      {stat.value}
                      <span className="text-sm font-normal text-muted-foreground ml-1">{stat.unit}</span>
                    </p>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Yield History Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">5-Year Yield Comparison</CardTitle>
          <CardDescription>Historical yield performance vs targets</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={yieldHistoryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="year" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                }}
                formatter={(value: number) => `${value.toLocaleString()} tonnes`}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="yield"
                name="Actual Yield"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="target"
                name="Target"
                stroke="hsl(var(--muted-foreground))"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Available Reports */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Available Reports</CardTitle>
          <CardDescription>Pre-generated reports ready for download</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {availableReports.map((report) => (
              <div
                key={report.id}
                className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <FileText className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{report.name}</p>
                    <p className="text-sm text-muted-foreground">{report.description}</p>
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Reports;
