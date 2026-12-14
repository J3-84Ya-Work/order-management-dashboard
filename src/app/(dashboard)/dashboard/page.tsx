'use client';

import { useEffect, useState } from 'react';
import { useAuthStore, useDashboardStore, useOrderStore } from '@/lib/store';
import Card, { CardContent } from '@/components/ui/Card';
import Badge, { getStatusBadgeVariant } from '@/components/ui/Badge';
import {
  ClipboardDocumentListIcon,
  ClockIcon,
  CogIcon,
  TruckIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { getKPIs } = useDashboardStore();
  const { orders } = useOrderStore();
  const [kpis, setKpis] = useState(getKPIs());

  useEffect(() => {
    setKpis(getKPIs());
  }, [orders, getKPIs]);

  const recentOrders = orders
    .filter(o => !o.isArchived)
    .slice(0, 6);

  // Calculate percentages for visual indicators
  const pendingPercent = kpis.totalOrders > 0 ? Math.round((kpis.pendingOrders / kpis.totalOrders) * 100) : 0;
  const progressPercent = kpis.totalOrders > 0 ? Math.round((kpis.inProgressOrders / kpis.totalOrders) * 100) : 0;
  const dispatchedPercent = kpis.totalOrders > 0 ? Math.round((kpis.dispatchedOrders / kpis.totalOrders) * 100) : 0;

  const kpiCards = [
    {
      label: 'Total Orders',
      value: kpis.totalOrders,
      icon: ClipboardDocumentListIcon,
      gradient: 'from-blue-500 to-blue-600',
      bgLight: 'bg-blue-50',
      textColor: 'text-blue-600',
      subtitle: 'All time orders',
    },
    {
      label: 'Pending',
      value: kpis.pendingOrders,
      icon: ClockIcon,
      gradient: 'from-amber-400 to-orange-500',
      bgLight: 'bg-amber-50',
      textColor: 'text-amber-600',
      subtitle: `${pendingPercent}% of total`,
      trend: pendingPercent > 30 ? 'up' : 'down',
    },
    {
      label: 'In Progress',
      value: kpis.inProgressOrders,
      icon: CogIcon,
      gradient: 'from-indigo-500 to-purple-600',
      bgLight: 'bg-indigo-50',
      textColor: 'text-indigo-600',
      subtitle: `${progressPercent}% of total`,
      trend: 'up',
    },
    {
      label: 'Dispatched',
      value: kpis.dispatchedOrders,
      icon: TruckIcon,
      gradient: 'from-emerald-500 to-green-600',
      bgLight: 'bg-emerald-50',
      textColor: 'text-emerald-600',
      subtitle: `${dispatchedPercent}% completed`,
      trend: dispatchedPercent > 50 ? 'up' : 'down',
    },
  ];

  const getStatusBorderColor = (status: string) => {
    switch (status) {
      case 'Pending': return 'border-l-yellow-500';
      case 'InProgress': return 'border-l-blue-500';
      case 'Ready': return 'border-l-green-500';
      case 'Dispatched': return 'border-l-gray-400';
      default: return 'border-l-gray-300';
    }
  };

  return (
    <div className="space-y-4">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Welcome back, {user?.name?.split(' ')[0]}</h2>
          <p className="text-xs text-gray-500">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
        </div>
      </div>

      {/* KPI Cards - 2 per row - Enhanced Design */}
      <div className="grid grid-cols-2 gap-3">
        {kpiCards.map((kpi) => (
          <div
            key={kpi.label}
            className="relative overflow-hidden bg-white rounded-xl shadow-sm border border-gray-100"
          >
            {/* Gradient accent bar */}
            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${kpi.gradient}`} />

            <div className="p-4">
              <div className="flex items-start justify-between">
                <div className={`p-2 rounded-lg ${kpi.bgLight}`}>
                  <kpi.icon className={`w-5 h-5 ${kpi.textColor}`} />
                </div>
                {kpi.trend && (
                  <div className={`flex items-center text-xs ${kpi.trend === 'up' ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {kpi.trend === 'up' ? (
                      <ArrowTrendingUpIcon className="w-4 h-4" />
                    ) : (
                      <ArrowTrendingDownIcon className="w-4 h-4" />
                    )}
                  </div>
                )}
              </div>

              <div className="mt-3">
                <p className="text-2xl font-bold text-gray-900">{kpi.value}</p>
                <p className="text-sm font-medium text-gray-700 mt-0.5">{kpi.label}</p>
                <p className="text-xs text-gray-400 mt-1">{kpi.subtitle}</p>
              </div>

              {/* Progress bar for non-total cards */}
              {kpi.label !== 'Total Orders' && (
                <div className="mt-3 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${kpi.gradient} rounded-full transition-all duration-500`}
                    style={{ width: `${kpi.subtitle.match(/\d+/)?.[0] || 0}%` }}
                  />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Recent Orders Header */}
      <div className="flex items-center justify-between pt-2">
        <h3 className="text-sm font-semibold text-gray-900">Recent Orders</h3>
        <span className="text-xs text-gray-500">{recentOrders.length} orders</span>
      </div>

      {/* Recent Orders */}
      <div className="space-y-2">
        {recentOrders.map((order) => (
          <Card
            key={order.id}
            className={`border-l-4 ${getStatusBorderColor(order.status)}`}
          >
            <CardContent className="p-3">
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-medium text-gray-900">{order.orderNumber}</p>
                <Badge variant={getStatusBadgeVariant(order.status)} className="text-[10px]">
                  {order.status === 'InProgress' ? 'Progress' : order.status}
                </Badge>
              </div>
              <p className="text-xs text-gray-700 truncate">{order.clientName}</p>
              <div className="flex items-center justify-between mt-1">
                <p className="text-[10px] text-gray-500">{order.itemCount} items</p>
                <p className="text-[10px] text-gray-500">
                  {format(new Date(order.orderDate), 'MMM d')}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
