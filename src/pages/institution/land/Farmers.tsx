import { useState, useEffect } from 'react';
import { Search, Filter, Plus, Eye, MoreHorizontal, Phone, Mail, ChevronLeft, ChevronRight } from 'lucide-react';
import { PageHeader, RiskLevelBadge, StatusBadge } from '@/components/shared';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useFarmerStore } from '@/stores/farmerStore';
import { Farmer } from '@/types';
import { useToast } from '@/hooks/use-toast';

const Farmers = () => {
  const { toast } = useToast();
  const {
    farmers,
    stats,
    isLoading,
    error,
    currentPage,
    totalPages,
    totalItems,
    searchQuery,
    fetchFarmers,
    fetchStats,
    deleteFarmer,
    setSearchQuery,
    setPage,
    setSelectedFarmer,
  } = useFarmerStore();

  const [activeTab, setActiveTab] = useState('all');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [farmerToDelete, setFarmerToDelete] = useState<Farmer | null>(null);
  const [localSearch, setLocalSearch] = useState(searchQuery);

  useEffect(() => {
    fetchFarmers();
    fetchStats();
  }, [fetchFarmers, fetchStats]);

  useEffect(() => {
    if (error) {
      toast({
        title: 'Error',
        description: error,
        variant: 'destructive',
      });
    }
  }, [error, toast]);

  const handleSearch = () => {
    setSearchQuery(localSearch);
    fetchFarmers(0, localSearch);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    fetchFarmers(newPage);
  };

  const handleDelete = async () => {
    if (farmerToDelete) {
      try {
        await deleteFarmer(farmerToDelete.id);
        toast({
          title: 'Farmer Deleted',
          description: `${farmerToDelete.firstName} ${farmerToDelete.lastName} has been removed.`,
        });
        setDeleteDialogOpen(false);
        setFarmerToDelete(null);
      } catch {
        // Error handled by store
      }
    }
  };

  // Filter farmers by status tab
  const filteredFarmers = farmers.filter((farmer) => {
    if (activeTab === 'all') return true;
    return farmer.status.toLowerCase() === activeTab;
  });

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const statsDisplay = [
    { label: 'Total Farmers', value: stats.total.toLocaleString() },
    { label: 'Active Contracts', value: stats.active.toLocaleString() },
    { label: 'Total Acreage', value: `${(stats.total * 20).toLocaleString()} ha` }, // Placeholder calculation
    { label: 'High Risk', value: stats.highRisk.toLocaleString() },
  ];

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
        {statsDisplay.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4 text-center">
              {isLoading ? (
                <>
                  <Skeleton className="h-8 w-16 mx-auto mb-1" />
                  <Skeleton className="h-4 w-20 mx-auto" />
                </>
              ) : (
                <>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </>
              )}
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
                    value={localSearch}
                    onChange={(e) => setLocalSearch(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="pl-9"
                  />
                </div>
                <Button variant="outline" size="icon" onClick={handleSearch}>
                  <Search className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="icon">
                  <Filter className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <Skeleton className="h-10 flex-1" />
                </div>
              ))}
            </div>
          ) : filteredFarmers.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No farmers found</p>
              <p className="text-sm text-muted-foreground mt-1">
                {searchQuery ? 'Try a different search term' : 'Register your first farmer to get started'}
              </p>
            </div>
          ) : (
            <>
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
                      <TableCell>{farmer.totalArea}</TableCell>
                      <TableCell>{farmer.healthScore}%</TableCell>
                      <TableCell>{farmer.yieldEstimate.toLocaleString()} t</TableCell>
                      <TableCell>
                        <RiskLevelBadge level={farmer.riskLevel} />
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
                            <DropdownMenuItem onClick={() => setSelectedFarmer(farmer)}>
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
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => {
                                setFarmerToDelete(farmer);
                                setDeleteDialogOpen(true);
                              }}
                            >
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              <div className="flex items-center justify-between mt-4 pt-4 border-t">
                <p className="text-sm text-muted-foreground">
                  Showing {filteredFarmers.length} of {totalItems} farmers
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 0}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <span className="text-sm">
                    Page {currentPage + 1} of {totalPages || 1}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage >= totalPages - 1}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Farmer</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{farmerToDelete?.firstName} {farmerToDelete?.lastName}"?
              This will also remove all associated data. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Farmers;
