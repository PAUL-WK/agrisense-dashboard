import { useState } from 'react';
import { Search, Filter, Plus, Eye, MoreHorizontal } from 'lucide-react';
import { PageHeader, HealthScoreBadge, StatusBadge } from '@/components/shared';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

// Mock data
const mockParcels = [
  { id: '1', code: 'P001', name: 'Sunrise Field', farmer: 'John Kamau', area: 12.5, county: 'Kisumu', variety: 'CO421', health: 92, status: 'ACTIVE', contract: 'UNDER_CONTRACT' },
  { id: '2', code: 'P002', name: 'Valley Block A', farmer: 'Mary Wanjiku', area: 8.2, county: 'Kakamega', variety: 'KEN82-247', health: 78, status: 'ACTIVE', contract: 'UNDER_CONTRACT' },
  { id: '3', code: 'P003', name: 'Riverside Plot', farmer: 'Peter Otieno', area: 15.0, county: 'Busia', variety: 'CO421', health: 45, status: 'ACTIVE', contract: 'NOT_CONTRACTED' },
  { id: '4', code: 'P004', name: 'Hilltop Farm', farmer: 'Sarah Achieng', area: 6.8, county: 'Kisumu', variety: 'N14', health: 88, status: 'DORMANT', contract: 'UNDER_CONTRACT' },
  { id: '5', code: 'P005', name: 'Green Acres', farmer: 'James Mwangi', area: 22.3, county: 'Kakamega', variety: 'KEN82-247', health: 65, status: 'ACTIVE', contract: 'UNDER_CONTRACT' },
];

const stats = [
  { label: 'Total Parcels', value: '245' },
  { label: 'Total Area', value: '4,820 ha' },
  { label: 'Active', value: '198' },
  { label: 'Under Contract', value: '187' },
  { label: 'With Alerts', value: '23' },
];

const Parcels = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredParcels = mockParcels.filter(
    (parcel) =>
      parcel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      parcel.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      parcel.farmer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Parcels"
        description="Manage registered agricultural parcels"
      >
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Add Parcel
        </Button>
      </PageHeader>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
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
          <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
            <CardTitle className="text-lg">All Parcels</CardTitle>
            <div className="flex items-center gap-3">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search parcels..."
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
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Farmer</TableHead>
                <TableHead>Area (ha)</TableHead>
                <TableHead>County</TableHead>
                <TableHead>Variety</TableHead>
                <TableHead>Health</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredParcels.map((parcel) => (
                <TableRow key={parcel.id}>
                  <TableCell className="font-medium">{parcel.code}</TableCell>
                  <TableCell>{parcel.name}</TableCell>
                  <TableCell>{parcel.farmer}</TableCell>
                  <TableCell>{parcel.area}</TableCell>
                  <TableCell>{parcel.county}</TableCell>
                  <TableCell>{parcel.variety}</TableCell>
                  <TableCell>
                    <HealthScoreBadge score={parcel.health} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge
                      status={parcel.status === 'ACTIVE' ? 'success' : 'neutral'}
                      label={parcel.status}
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
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem>Edit</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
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

export default Parcels;
