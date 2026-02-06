import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Lock, Globe, MoreVertical, Pencil, Copy, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface MapItem {
  id: string;
  name: string;
  thumbnail?: string;
  isPublic: boolean;
  createdBy: string;
  updatedAt: string;
}

const MapsList = () => {
  const navigate = useNavigate();
  const [maps, setMaps] = useState<MapItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Map data - organized by purpose
  const mockMaps: MapItem[] = [
    {
      id: 'farms',
      name: 'Farms',
      isPublic: true,
      createdBy: 'System',
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'health-status',
      name: 'Health Status',
      isPublic: true,
      createdBy: 'System',
      updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'vrm',
      name: 'Variable Rate Map',
      isPublic: false,
      createdBy: 'John Ochieng',
      updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'harvesting',
      name: 'Harvesting',
      isPublic: false,
      createdBy: 'Mary Wanjiku',
      updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'biophysical',
      name: 'Biophysical Indicators',
      isPublic: true,
      createdBy: 'System',
      updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ];

  useEffect(() => {
    // Simulate API call
    const loadMaps = async () => {
      setIsLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 500));
      setMaps(mockMaps);
      setIsLoading(false);
    };
    loadMaps();
  }, []);

  const getInitials = (name: string) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 14) return 'Last week';
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString();
  };

  const openMap = (map: MapItem) => {
    navigate(`/institution/maps/${map.id}`);
  };

  const createMap = () => {
    navigate('/institution/maps/new');
  };

  const handleEdit = (map: MapItem) => {
    navigate(`/institution/maps/${map.id}`);
  };

  const handleDuplicate = (map: MapItem) => {
    console.log('Duplicate map:', map.id);
  };

  const handleDelete = (map: MapItem) => {
    console.log('Delete map:', map.id);
  };

  // Satellite imagery thumbnails - Mumias/Kakamega sugarcane region
  const mapThumbnails: Record<string, string> = {
    'farms': 'https://mt1.google.com/vt/lyrs=s&x=4663&y=4096&z=13',
    'health-status': 'https://mt1.google.com/vt/lyrs=s&x=4662&y=4095&z=13',
    'vrm': 'https://mt1.google.com/vt/lyrs=s&x=4664&y=4095&z=13',
    'harvesting': 'https://mt1.google.com/vt/lyrs=s&x=4662&y=4097&z=13',
    'biophysical': 'https://mt1.google.com/vt/lyrs=s&x=4663&y=4097&z=13',
  };

  // Fallback thumbnail
  const fallbackThumbnails = [
    'https://mt1.google.com/vt/lyrs=s&x=4662&y=4096&z=13',
  ];

  // Get thumbnail for a map
  const getMapThumbnail = (mapId: string, customThumbnail?: string) => {
    if (customThumbnail) return customThumbnail;
    if (mapThumbnails[mapId]) return mapThumbnails[mapId];
    // Fallback based on map ID hash
    const index = mapId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % fallbackThumbnails.length;
    return fallbackThumbnails[index];
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Maps"
        description="Enrich your spatial data by creating interactive maps and bring it to life."
      >
        <Button onClick={createMap}>
          <Plus className="w-4 h-4 mr-2" />
          Create Map
        </Button>
      </PageHeader>

      <div className="bg-card rounded-xl p-6 min-h-[400px]">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center space-y-4">
              <Skeleton className="h-12 w-12 rounded-full mx-auto" />
              <Skeleton className="h-4 w-32 mx-auto" />
            </div>
          </div>
        ) : maps.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Globe className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-2">No maps yet</h3>
            <p className="text-sm mb-4">Create your first map to visualize your spatial data</p>
            <Button onClick={createMap}>
              <Plus className="w-4 h-4 mr-2" />
              Create Map
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {maps.map((map) => (
              <div
                key={map.id}
                className="group bg-background border border-border rounded-lg overflow-hidden cursor-pointer transition-all hover:border-primary hover:shadow-md"
                onClick={() => openMap(map)}
              >
                {/* Thumbnail */}
                <div className="relative h-40 bg-muted overflow-hidden">
                  <img
                    src={getMapThumbnail(map.id, map.thumbnail)}
                    alt={map.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2.5 left-2.5 w-7 h-7 bg-background/90 rounded-md flex items-center justify-center">
                    {map.isPublic ? (
                      <Globe className="w-3.5 h-3.5 text-muted-foreground" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-muted-foreground" />
                    )}
                  </div>
                </div>

                {/* Info */}
                <div className="p-3.5">
                  <div className="flex items-start justify-between mb-2.5">
                    <h3 className="font-semibold text-sm text-foreground truncate flex-1 pr-2">
                      {map.name}
                    </h3>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEdit(map)}>
                          <Pencil className="w-4 h-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDuplicate(map)}>
                          <Copy className="w-4 h-4 mr-2" />
                          Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={() => handleDelete(map)}
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-[10px] font-semibold">
                        {getInitials(map.createdBy)}
                      </div>
                      <span className="text-xs text-muted-foreground truncate max-w-[100px]">
                        {map.createdBy}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">{formatDate(map.updatedAt)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MapsList;
