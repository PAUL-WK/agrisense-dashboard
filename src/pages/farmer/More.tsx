import { Link } from 'react-router-dom';
import {
  ClipboardList,
  FileText,
  Settings,
  HelpCircle,
  Bell,
  Lightbulb,
  Phone,
  ChevronRight,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useAuthStore } from '@/stores/authStore';

const menuItems = [
  {
    title: 'Farm Management',
    items: [
      { label: 'Farm Inputs', description: 'Log fertilizer, irrigation & more', icon: ClipboardList, path: '/farmer/inputs', color: 'bg-info/10 text-info' },
      { label: 'Recommendations', description: 'AI-powered farming tips', icon: Lightbulb, path: '/farmer/recommendations', color: 'bg-warning/10 text-warning' },
      { label: 'Reports', description: 'View and download reports', icon: FileText, path: '/farmer/reports', color: 'bg-success/10 text-success' },
    ],
  },
  {
    title: 'Account',
    items: [
      { label: 'Notifications', description: 'Manage alert preferences', icon: Bell, path: '/farmer/settings', color: 'bg-primary/10 text-primary' },
      { label: 'Settings', description: 'Account and app settings', icon: Settings, path: '/farmer/settings', color: 'bg-muted text-muted-foreground' },
    ],
  },
  {
    title: 'Support',
    items: [
      { label: 'Help Center', description: 'FAQs and guides', icon: HelpCircle, path: '/farmer/help', color: 'bg-secondary text-secondary-foreground' },
      { label: 'Contact Support', description: 'Get help from our team', icon: Phone, path: '/farmer/support', color: 'bg-accent text-accent-foreground' },
    ],
  },
];

const FarmerMore = () => {
  const { user } = useAuthStore();

  return (
    <div className="p-4 space-y-6">
      {/* User Info */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xl font-semibold">
              {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
            </div>
            <div>
              <h2 className="font-semibold text-lg text-foreground">
                {user?.firstName} {user?.lastName}
              </h2>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
              <p className="text-xs text-muted-foreground mt-1">Farmer ID: {user?.id?.slice(0, 8) || 'N/A'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Menu Sections */}
      {menuItems.map((section) => (
        <div key={section.title} className="space-y-2">
          <h3 className="text-sm font-semibold text-muted-foreground px-1">{section.title}</h3>
          <Card>
            <CardContent className="p-0 divide-y divide-border">
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    to={item.path}
                    className="flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors"
                  >
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${item.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{item.label}</p>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </Link>
                );
              })}
            </CardContent>
          </Card>
        </div>
      ))}

      {/* App Version */}
      <p className="text-center text-xs text-muted-foreground pt-4">
        SugarSense v1.0.0
      </p>
    </div>
  );
};

export default FarmerMore;
