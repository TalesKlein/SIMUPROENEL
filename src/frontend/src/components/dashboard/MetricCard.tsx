'use client';

import { LucideIcon } from 'lucide-react';
import { Card, CardBody } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

export interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
}

/**
 * MetricCard - Component
 * 
 * KPI metric card for dashboard
 * Features: Icon, value, trend indicator, variants
 * Used in: Dashboard metrics section
 */
export function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  variant = 'default',
}: MetricCardProps) {
  const variantStyles = {
    default: 'border-gray-200',
    primary: 'border-blue-200 bg-blue-50/50',
    success: 'border-green-200 bg-green-50/50',
    warning: 'border-yellow-200 bg-yellow-50/50',
    error: 'border-red-200 bg-red-50/50',
  };

  const iconBgStyles = {
    default: 'bg-gray-100 text-gray-600',
    primary: 'bg-blue-100 text-blue-600',
    success: 'bg-green-100 text-green-600',
    warning: 'bg-yellow-100 text-yellow-600',
    error: 'bg-red-100 text-red-600',
  };

  return (
    <Card className={cn('hover:shadow-lg transition-shadow', variantStyles[variant])}>
      <CardBody>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-600 mb-2">
              {title}
            </p>
            
            <p className="text-3xl font-bold text-gray-900 mb-1">
              {value}
            </p>
            
            {subtitle && (
              <p className="text-sm text-gray-500">
                {subtitle}
              </p>
            )}
            
            {trend && (
              <div className="flex items-center gap-1 mt-2">
                <span
                  className={cn(
                    'text-sm font-medium',
                    trend.isPositive ? 'text-green-600' : 'text-red-600'
                  )}
                >
                  {trend.isPositive ? '+' : ''}{trend.value}%
                </span>
                <svg
                  className={cn(
                    'w-4 h-4',
                    trend.isPositive ? 'text-green-600 rotate-0' : 'text-red-600 rotate-180'
                  )}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.293 7.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L6.707 7.707a1 1 0 01-1.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="text-xs text-gray-500 ml-1">
                  vs mes anterior
                </span>
              </div>
            )}
          </div>

          {Icon && (
            <div className={cn(
              'w-12 h-12 rounded-lg flex items-center justify-center',
              iconBgStyles[variant]
            )}>
              <Icon className="w-6 h-6" />
            </div>
          )}
        </div>
      </CardBody>
    </Card>
  );
}