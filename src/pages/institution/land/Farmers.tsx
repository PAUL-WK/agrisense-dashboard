import { useState } from 'react';
import { Search, Filter, Plus, Eye, MoreHorizontal, Phone, Mail } from 'lucide-react';
import { PageHeader, RiskLevelBadge, StatusBadge } from '@/components/shared';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

// Mock data
const mockFarmers = [
  { id: '1', firstName: 'John', lastName: 'Kamau', phone: '+254712345678', zone: 'Western', fieldsCount: 3, area: 35.2, health: 85, yieldEst: 2800, risk: 'LOW' as const, status: 'ACTIVE' as const },
  { id: '2', firstName: 'Mary', lastName: 'Wanjiku', phone: '+254723456789', zone: 'Nyanza', fieldsCount: 2, area: 18.5, health: 72, yieldEst: 1480, risk: 'MEDIUM' as const, status: 'ACTIVE' as const },
  { id: '3', firstName: 'Peter', lastName: 'Otieno', phone: '+254734567890', zone: 'Western', fieldsCount: 4, area: 52.0, health: 45, yieldEst: 3120, risk: 'HIGH' as const, status: 'FLAGGED' as const },
  { id: '4', firstName: 'Sarah', lastName: 'Achieng', phone: '+254745678901', zone: 'Nyanza', fieldsCount: 1, area: 6.8, health: 88, yieldEst: 544, risk: 'LOW' as const, status: 'PENDING' as const },
  { id: '5', firstName: 'James', lastName: 'Mwangi', phone: '+254756789012', zone: 'Central', fieldsCount: 5, area: 78.3, health: 65, yieldEst: 6264, risk: 'MEDIUM' as const, status: 'ACTIVE' as const },
];

const stats = [
  { label: 'Total Farmers', value: '248' },
  { label: 'Active Contracts', value: '187' },
  { label: 'Total Acreage', value: '4,820 ha' },
  { label: 'High Risk', value: '18' },
];

const Farmers = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  const filteredFarmers = mockFarmers.filter((farmer) => {
    const matchesSearch =
      farmer.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      farmer.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      farmer.phone.includes(searchTerm);
    
    if (activeTab === 'all') return matchesSearch;
    return matchesSearch && farmer.status.toLowerCase() === activeTab;
  });

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Farmers"
        description="Manage contracted farmers and their profiles"
      >
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Register Farmer
        </Button>
      </PageHeader>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Data Table */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList>
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="active">Active</TabsTrigger>
                  <TabsTrigger value="pending">Pending</TabsTrigger>
                  <TabsTrigger value="flagged">Flagged</TabsTrigger>
                </TabsList>
              </Tabs>
              <div className="flex items-center gap-3">
                <div className="relative flex-1 md:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search farmers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <Button variant="outline" size="icon">
                  <Filter className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Farmer</TableHead>
                <TableHead>Zone</TableHead>
                <TableHead>Fields</TableHead>
                <TableHead>Area (ha)</TableHead>
                <TableHead>Health</TableHead>
                <TableHead>Yield Est.</TableHead>
                <TableHead>Risk</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredFarmers.map((farmer) => (
                <TableRow key={farmer.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarFallback className="bg-primary/10 text-primary text-sm">
                          {getInitials(farmer.firstName, farmer.lastName)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{farmer.firstName} {farmer.lastName}</p>
                        <p className="text-sm text-muted-foreground">{farmer.phone}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{farmer.zone}</TableCell>
                  <TableCell>{farmer.fieldsCount}</TableCell>
                  <TableCell>{farmer.area}</TableCell>
                  <TableCell>{farmer.health}%</TableCell>
                  <TableCell>{farmer.yieldEst.toLocaleString()} t</TableCell>
                  <TableCell>
                    <RiskLevelBadge level={farmer.risk} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge
                      status={
                        farmer.status === 'ACTIVE' ? 'success' :
                        farmer.status === 'PENDING' ? 'warning' :
                        farmer.status === 'FLAGGED' ? 'danger' : 'neutral'
                      }
                      label={farmer.status}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Eye className="w-4 h-4 mr-2" />
                          View Profile
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Phone className="w-4 h-4 mr-2" />
                          Call
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Mail className="w-4 h-4 mr-2" />
                          Send Message
                        </DropdownMenuItem>
                        <DropdownMenuItem>Edit</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default Farmers;
