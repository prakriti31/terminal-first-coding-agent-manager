import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  iconColor?: string;
  iconBg?: string;
  trend?: { value: string; up?: boolean };
}

export const StatsCard = ({ title, value, subtitle, icon: Icon, iconColor = 'text-brand-600', iconBg = 'bg-brand-50', trend }: StatsCardProps) => (
  <div className="bg-white rounded-lg border border-border shadow-card p-5">
    <div className="flex items-start justify-between">
      <div className="flex-1">
        <p className="text-sm text-ink-secondary font-medium">{title}</p>
        <p className="text-2xl font-bold text-ink mt-1 tabular-nums">{value}</p>
        {subtitle && <p className="text-xs text-ink-tertiary mt-0.5">{subtitle}</p>}
        {trend && (
          <p className={cn('text-xs font-medium mt-1', trend.up ? 'text-green-600' : 'text-red-500')}>
            {trend.up ? '↑' : '↓'} {trend.value}
          </p>
        )}
      </div>
      <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', iconBg)}>
        <Icon className={cn('h-5 w-5', iconColor)} />
      </div>
    </div>
  </div>
);
