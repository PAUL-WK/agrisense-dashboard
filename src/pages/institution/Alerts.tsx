import { useState, useEffect } from 'react';
import { Search, Filter, Check, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import { PageHeader, AlertSeverityBadge, StatusBadge } from '@/components/shared';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAlertStore } from '@/stores/alertStore';
import { Alert } from '@/types';
import { useToast } from '@/hooks/use-toast';

const InstitutionAlerts = () => {
  const { toast } = useToast();
  const {
    alerts,
    counts,
    isLoading,
    error,
    currentPage,
    totalPages,
    totalItems,
    fetchAlerts,
    fetchCounts,
    resolveAlert,
    setFilters,
    setPage,
    setSelectedAlert,
  } = useAlertStore();

  const [activeTab, setActiveTab] = useState('all');
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [selectedAlertDetails, setSelectedAlertDetails] = useState<Alert | null>(null);

  useEffect(() => {
    fetchAlerts();
    fetchCounts();
  }, [fetchAlerts, fetchCounts]);

  useEffect(() => {
    if (error) {
      toast({
        title: 'Error',
        description: error,
        variant: 'destructive',
      });
    }
  }, [error, toast]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    if (value === 'all') {
      setFilters({});
    } else if (value === 'active') {
      setFilters({ status: 'ACTIVE' });
    } else if (value === 'resolved') {
      setFilters({ status: 'RESOLVED' });
    } else {
      setFilters({ severity: value.toUpperCase() as 'CRITICAL' | 'WARNING' | 'INFO' });
    }
    fetchAlerts(0);
  };

  const handleResolve = async (alert: Alert) => {
    try {
      await resolveAlert(alert.id);
      toast({
        title: 'Alert Resolved',
        description: `"${alert.title}" has been marked as resolved.`,
      });
    } catch {
      // Error handled by store
    }
  };

  const handleViewDetails = (alert: Alert) => {
    setSelectedAlertDetails(alert);
    setSelectedAlert(alert);
    setDetailsDialogOpen(true);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    fetchAlerts(newPage);
  };

  const statsDisplay = [
    { label: 'Critical', value: counts?.critical ?? 0, color: 'text-destructive' },
    { label: 'Warning', value: counts?.warning ?? 0, color: 'text-warning' },
    { label: 'Info', value: counts?.info ?? 0, color: 'text-info' },
    { label: 'Resolved', value: counts?.resolved ?? 0, color: 'text-success' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Alerts"
        description="Monitor and manage system alerts across all parcels"
      />

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statsDisplay.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4 text-center">
              {isLoading ? (
                <>
                  <Skeleton className="h-8 w-12 mx-auto mb-1" />
                  <Skeleton className="h-4 w-16 mx-auto" />
                </>
              ) : (
                <>
                  <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Alerts Table */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
            <Tabs value={activeTab} onValueChange={handleTabChange}>
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="critical">Critical</TabsTrigger>
                <TabsTrigger value="warning">Warning</TabsTrigger>
                <TabsTrigger value="resolved">Resolved</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="flex items-center gap-3">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search alerts..." className="pl-9" />
              </div>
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
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : alerts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No alerts found</p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Severity</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Parcel</TableHead>
                    <TableHead>Farmer</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {alerts.map((alert) => (
                    <TableRow key={alert.id}>
                      <TableCell>
                        <AlertSeverityBadge severity={alert.severity} />
                      </TableCell>
                      <TableCell className="font-medium max-w-[200px] truncate">
                        {alert.title}
                      </TableCell>
                      <TableCell>{alert.parcelName || 'N/A'}</TableCell>
                      <TableCell>{alert.farmerName || 'N/A'}</TableCell>
                      <TableCell className="capitalize">{alert.category?.toLowerCase().replace('_', ' ') ?? 'N/A'}</TableCell>
                      <TableCell>
                        <StatusBadge
                          status={alert.status === 'RESOLVED' ? 'success' : alert.status === 'ACKNOWLEDGED' ? 'warning' : 'danger'}
                          label={alert.status}
                        />
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(alert.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleViewDetails(alert)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          {alert.status !== 'RESOLVED' && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleResolve(alert)}
                            >
                              <Check className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              <div className="flex items-center justify-between mt-4 pt-4 border-t">
                <p className="text-sm text-muted-foreground">
                  Showing {alerts.length} of {totalItems} alerts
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

      {/* Alert Details Dialog */}
      <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedAlertDetails && <AlertSeverityBadge severity={selectedAlertDetails.severity} />}
              {selectedAlertDetails?.title}
            </DialogTitle>
            <DialogDescription>
              {selectedAlertDetails?.parcelName} - {selectedAlertDetails?.farmerName}
            </DialogDescription>
          </DialogHeader>
          {selectedAlertDetails && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-semibold mb-1">Description</h4>
                <p className="text-sm text-muted-foreground">{selectedAlertDetails.description}</p>
              </div>
              {selectedAlertDetails.diagnosis && (
                <div>
                  <h4 className="text-sm font-semibold mb-1">Diagnosis</h4>
                  <p className="text-sm text-muted-foreground">{selectedAlertDetails.diagnosis}</p>
                </div>
              )}
              {selectedAlertDetails.prescription && (
                <div>
                  <h4 className="text-sm font-semibold mb-1">Recommended Actions</h4>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{selectedAlertDetails.prescription}</p>
                </div>
              )}
              {selectedAlertDetails.economicImpact && (
                <div className="p-3 rounded-lg bg-muted">
                  <h4 className="text-sm font-semibold mb-1">Economic Impact</h4>
                  <p className="text-sm text-muted-foreground">{selectedAlertDetails.economicImpact}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailsDialogOpen(false)}>
              Close
            </Button>
            {selectedAlertDetails?.status !== 'RESOLVED' && (
              <Button onClick={() => {
                if (selectedAlertDetails) handleResolve(selectedAlertDetails);
                setDetailsDialogOpen(false);
              }}>
                Mark Resolved
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default InstitutionAlerts;
