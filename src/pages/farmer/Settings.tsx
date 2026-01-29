import { PageHeader } from '@/components/shared';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuthStore } from '@/stores/authStore';

const FarmerSettings = () => {
  const { user } = useAuthStore();

  const getInitials = (firstName?: string, lastName?: string) => {
    return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase() || 'U';
  };

  return (
    <div className="p-4 space-y-6">
      <h1 className="text-xl font-bold text-foreground">Settings</h1>

      {/* Profile Section */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg">Profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={user?.avatar} />
              <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                {getInitials(user?.firstName, user?.lastName)}
              </AvatarFallback>
            </Avatar>
            <Button variant="outline" size="sm">Change</Button>
          </div>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="firstName">First Name</Label>
              <Input id="firstName" defaultValue={user?.firstName} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lastName">Last Name</Label>
              <Input id="lastName" defaultValue={user?.lastName} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" defaultValue={user?.phone || ''} />
            </div>
          </div>

          <Button className="w-full">Save Changes</Button>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg">Notifications</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-sm">SMS Alerts</p>
              <p className="text-xs text-muted-foreground">Critical alerts via SMS</p>
            </div>
            <Switch defaultChecked />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-sm">Push Notifications</p>
              <p className="text-xs text-muted-foreground">In-app notifications</p>
            </div>
            <Switch defaultChecked />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-sm">Weekly Reports</p>
              <p className="text-xs text-muted-foreground">Summary via email</p>
            </div>
            <Switch />
          </div>
        </CardContent>
      </Card>

      {/* Language & Units */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg">Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1.5">
            <Label>Language</Label>
            <div className="flex gap-2">
              <Button variant="default" size="sm">English</Button>
              <Button variant="outline" size="sm">Kiswahili</Button>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Units</Label>
            <div className="flex gap-2">
              <Button variant="default" size="sm">Metric (ha)</Button>
              <Button variant="outline" size="sm">Acres</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FarmerSettings;
