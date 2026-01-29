import { Map as MapIcon, Satellite, Mountain } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useMapStore } from '@/stores/mapStore';
import { Basemap } from '@/types';

interface BasemapSwitcherProps {
  className?: string;
}

export const BasemapSwitcher = ({ className = '' }: BasemapSwitcherProps) => {
  const { basemaps, selectedBasemap, setSelectedBasemap } = useMapStore();

  const getBasemapIcon = (type: Basemap['type']) => {
    switch (type) {
      case 'SATELLITE':
        return <Satellite className="w-4 h-4" />;
      case 'TERRAIN':
        return <Mountain className="w-4 h-4" />;
      default:
        return <MapIcon className="w-4 h-4" />;
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className={`bg-card shadow-md ${className}`}
        >
          {selectedBasemap ? getBasemapIcon(selectedBasemap.type) : <MapIcon className="w-4 h-4" />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        {basemaps.map((basemap) => (
          <DropdownMenuItem
            key={basemap.id}
            onClick={() => setSelectedBasemap(basemap)}
            className={selectedBasemap?.id === basemap.id ? 'bg-accent' : ''}
          >
            {getBasemapIcon(basemap.type)}
            <span className="ml-2">{basemap.name}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default BasemapSwitcher;
