import { useState, useEffect } from 'react';
import { Search, Filter, Plus, Eye, MoreHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';
import { PageHeader, HealthScoreBadge, StatusBadge } from '@/components/shared';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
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
import { useParcelStore } from '@/stores/parcelStore';
import { Parcel } from '@/types';
import { useToast } from '@/hooks/use-toast';

const Parcels = () => {
  const { toast } = useToast();
  const {
    parcels,
    stats,
    isLoading,
    error,
    currentPage,
    totalPages,
    totalItems,
    searchQuery,
    fetchParcels,
    fetchStats,
    deleteParcel,
    setSearchQuery,
    setPage,
    setSelectedParcel,
  } = useParcelStore();

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [parcelToDelete, setParcelToDelete] = useState<Parcel | null>(null);
  const [localSearch, setLocalSearch] = useState(searchQuery);

  useEffect(() => {
    fetchParcels();
    fetchStats();
  }, [fetchParcels, fetchStats]);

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
    fetchParcels(0, localSearch);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    fetchParcels(newPage);
  };

  const handleDelete = async () => {
    if (parcelToDelete) {
      try {
        await deleteParcel(parcelToDelete.id);
        toast({
          title: 'Parcel Deleted',
          description: `${parcelToDelete.name} has been deleted successfully.`,
        });
        setDeleteDialogOpen(false);
        setParcelToDelete(null);
      } catch {
        // Error handled by store
      }
    }
  };

  const statsDisplay = [
    { label: 'Total Parcels', value: stats.total.toLocaleString() },
    { label: 'Total Area', value: `${stats.totalArea.toLocaleString()} ha` },
    { label: 'Active', value: stats.active.toLocaleString() },
    { label: 'Under Contract', value: stats.underContract.toLocaleString() },
    { label: 'With Alerts', value: stats.withAlerts.toLocaleString() },
  ];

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
          <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
            <CardTitle className="text-lg">All Parcels</CardTitle>
            <div className="flex items-center gap-3">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search parcels..."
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
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-10 w-full" />
                </div>
              ))}
            </div>
          ) : parcels.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No parcels found</p>
              <p className="text-sm text-muted-foreground mt-1">
                {searchQuery ? 'Try a different search term' : 'Add your first parcel to get started'}
              </p>
            </div>
          ) : (
            <>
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
                  {parcels.map((parcel) => (
                    <TableRow key={parcel.id}>
                      <TableCell className="font-medium">{parcel.code}</TableCell>
                      <TableCell>{parcel.name}</TableCell>
                      <TableCell>{parcel.farmerName}</TableCell>
                      <TableCell>{parcel.area}</TableCell>
                      <TableCell>{parcel.county}</TableCell>
                      <TableCell>{parcel.variety}</TableCell>
                      <TableCell>
                        <HealthScoreBadge score={parcel.healthScore} />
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
                            <DropdownMenuItem onClick={() => setSelectedParcel(parcel)}>
                              <Eye className="w-4 h-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem>Edit</DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => {
                                setParcelToDelete(parcel);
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
                  Showing {parcels.length} of {totalItems} parcels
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
            <DialogTitle>Delete Parcel</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{parcelToDelete?.name}"? This action cannot be undone.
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

export default Parcels;
