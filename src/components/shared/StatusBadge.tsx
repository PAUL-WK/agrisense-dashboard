import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

type StatusType = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

interface StatusBadgeProps {
  status: StatusType;
  label: string;
  className?: string;
}

const statusStyles: Record<StatusType, string> = {
  success: 'bg-success/10 text-success border-success/20 hover:bg-success/20',
  warning: 'bg-warning/10 text-warning border-warning/20 hover:bg-warning/20',
  danger: 'bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive/20',
  info: 'bg-info/10 text-info border-info/20 hover:bg-info/20',
  neutral: 'bg-muted text-muted-foreground border-border hover:bg-muted/80',
};

export const StatusBadge = ({ status, label, className }: StatusBadgeProps) => {
  return (
    <Badge variant="outline" className={cn('font-medium', statusStyles[status], className)}>
      {label}
    </Badge>
  );
};

// Health score badge with color based on value
interface HealthScoreBadgeProps {
  score: number;
  className?: string;
}

export const HealthScoreBadge = ({ score, className }: HealthScoreBadgeProps) => {
  let status: StatusType = 'success';
  if (score < 50) status = 'danger';
  else if (score < 75) status = 'warning';

  return (
    <StatusBadge
      status={status}
      label={`${score}%`}
      className={className}
    />
  );
};

// Risk level badge
interface RiskLevelBadgeProps {
  level: 'LOW' | 'MEDIUM' | 'HIGH';
  className?: string;
}

export const RiskLevelBadge = ({ level, className }: RiskLevelBadgeProps) => {
  const statusMap: Record<string, StatusType> = {
    LOW: 'success',
    MEDIUM: 'warning',
    HIGH: 'danger',
  };

  return (
    <StatusBadge
      status={statusMap[level]}
      label={level}
      className={className}
    />
  );
};

// Alert severity badge
interface AlertSeverityBadgeProps {
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  className?: string;
}

export const AlertSeverityBadge = ({ severity, className }: AlertSeverityBadgeProps) => {
  const statusMap: Record<string, StatusType> = {
    CRITICAL: 'danger',
    WARNING: 'warning',
    INFO: 'info',
  };

  return (
    <StatusBadge
      status={statusMap[severity]}
      label={severity}
      className={className}
    />
  );
};
