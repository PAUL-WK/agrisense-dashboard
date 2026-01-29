import { useState } from 'react';
import { Plus, Calendar, Droplets, Leaf, Bug, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

// Mock data for inputs
const mockInputs = [
  { id: '1', type: 'FERTILIZER', name: 'NPK 17-17-17', field: 'Sunrise Field', quantity: '50 kg', date: '2024-03-15', cost: 'KES 3,500' },
  { id: '2', type: 'IRRIGATION', name: 'Drip Irrigation', field: 'Valley Block A', quantity: '4 hours', date: '2024-03-14', cost: 'KES 500' },
  { id: '3', type: 'PESTICIDE', name: 'Stem Borer Control', field: 'Riverside Plot', quantity: '2 L', date: '2024-03-10', cost: 'KES 2,800' },
  { id: '4', type: 'FERTILIZER', name: 'Urea', field: 'Sunrise Field', quantity: '25 kg', date: '2024-03-08', cost: 'KES 1,750' },
];

const inputTypes = [
  { value: 'FERTILIZER', label: 'Fertilizer', icon: Leaf, color: 'text-success bg-success/10' },
  { value: 'IRRIGATION', label: 'Irrigation', icon: Droplets, color: 'text-info bg-info/10' },
  { value: 'PESTICIDE', label: 'Pesticide', icon: Bug, color: 'text-warning bg-warning/10' },
  { value: 'OTHER', label: 'Other', icon: Plus, color: 'text-muted-foreground bg-muted' },
];

const FarmerInputs = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);

  const filteredInputs = mockInputs.filter((input) => {
    if (activeTab === 'all') return true;
    return input.type.toLowerCase() === activeTab;
  });

  const getInputIcon = (type: string) => {
    const inputType = inputTypes.find((t) => t.value === type);
    if (inputType) {
      const Icon = inputType.icon;
      return <Icon className="w-5 h-5" />;
    }
    return <Plus className="w-5 h-5" />;
  };

  const getInputColor = (type: string) => {
    const inputType = inputTypes.find((t) => t.value === type);
    return inputType?.color || 'text-muted-foreground bg-muted';
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-foreground">Farm Inputs</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="w-4 h-4 mr-1" />
              Log Input
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Log Farm Input</DialogTitle>
              <DialogDescription>
                Record fertilizer, irrigation, pesticide, or other farm inputs.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="input-type">Input Type</Label>
                <Select>
                  <SelectTrigger id="input-type">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {inputTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="input-name">Name/Description</Label>
                <Input id="input-name" placeholder="e.g., NPK 17-17-17" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="field">Field</Label>
                <Select>
                  <SelectTrigger id="field">
                    <SelectValue placeholder="Select field" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Sunrise Field</SelectItem>
                    <SelectItem value="2">Valley Block A</SelectItem>
                    <SelectItem value="3">Riverside Plot</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input id="quantity" placeholder="e.g., 50 kg" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cost">Cost (KES)</Label>
                  <Input id="cost" type="number" placeholder="0" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">Application Date</Label>
                <Input id="date" type="date" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea id="notes" placeholder="Any additional notes..." rows={2} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={() => setDialogOpen(false)}>Save Input</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-foreground">KES 8,550</p>
            <p className="text-xs text-muted-foreground">Total Spent (Mar)</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-foreground">12</p>
            <p className="text-xs text-muted-foreground">Inputs Logged</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="fertilizer">Fertilizer</TabsTrigger>
          <TabsTrigger value="irrigation">Water</TabsTrigger>
          <TabsTrigger value="pesticide">Pesticide</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Input History */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Recent Inputs</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {filteredInputs.length === 0 ? (
            <div className="p-6 text-center">
              <p className="text-muted-foreground">No inputs recorded yet</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filteredInputs.map((input) => (
                <div key={input.id} className="p-4 flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getInputColor(input.type)}`}>
                    {getInputIcon(input.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">{input.name}</p>
                    <p className="text-sm text-muted-foreground">{input.field} • {input.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-foreground">{input.cost}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {input.date}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default FarmerInputs;
