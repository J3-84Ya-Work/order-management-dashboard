'use client';

import { useState, useMemo } from 'react';
import { useAuthStore, useOrderStore } from '@/lib/store';
import Card from '@/components/ui/Card';
import {
  ChartBarIcon,
  UserGroupIcon,
  CubeIcon,
  TrophyIcon,
  ArrowTrendingDownIcon,
  ArrowTrendingUpIcon,
  UserIcon,
  ChevronDownIcon,
  PresentationChartBarIcon,
} from '@heroicons/react/24/outline';
import { dummyUsers } from '@/data/dummyData';

type ReportTab = 'overview' | 'charts' | 'clients' | 'products' | 'salesPerson';

// Simple Bar Chart Component
function BarChart({
  data,
  title,
  valueKey = 'value',
  labelKey = 'name',
  color = 'blue'
}: {
  data: { name: string; value: number; qty?: number }[];
  title: string;
  valueKey?: string;
  labelKey?: string;
  color?: 'blue' | 'green' | 'purple' | 'amber';
}) {
  const maxValue = Math.max(...data.map(d => d.value), 1);

  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-emerald-500',
    purple: 'bg-purple-500',
    amber: 'bg-amber-500',
  };

  return (
    <Card className="p-4">
      <h3 className="text-sm font-semibold text-gray-900 mb-4">{title}</h3>
      <div className="space-y-3">
        {data.slice(0, 5).map((item, index) => (
          <div key={index}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-gray-600 truncate max-w-[60%]">{item.name}</span>
              <span className="text-xs font-semibold text-gray-900">
                {typeof item.value === 'number' && item.value > 1000
                  ? `₹${(item.value / 1000).toFixed(1)}K`
                  : item.value.toLocaleString()}
              </span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full ${colorClasses[color]} rounded-full transition-all duration-500`}
                style={{ width: `${(item.value / maxValue) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

// Donut Chart Component
function DonutChart({
  data,
  title,
  centerValue,
  centerLabel,
}: {
  data: { name: string; value: number; color: string }[];
  title: string;
  centerValue: string | number;
  centerLabel: string;
}) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  let currentAngle = 0;

  return (
    <Card className="p-4">
      <h3 className="text-sm font-semibold text-gray-900 mb-4">{title}</h3>
      <div className="flex items-center justify-center gap-4">
        {/* SVG Donut */}
        <div className="relative w-32 h-32">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            {data.map((item, index) => {
              const percentage = (item.value / total) * 100;
              const strokeDasharray = `${percentage * 2.51327} ${251.327 - percentage * 2.51327}`;
              const strokeDashoffset = -currentAngle * 2.51327;
              currentAngle += percentage;

              return (
                <circle
                  key={index}
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke={item.color}
                  strokeWidth="12"
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-500"
                />
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-bold text-gray-900">{centerValue}</span>
            <span className="text-xs text-gray-500">{centerLabel}</span>
          </div>
        </div>

        {/* Legend */}
        <div className="space-y-2">
          {data.map((item, index) => (
            <div key={index} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="text-xs text-gray-600">{item.name}</span>
              <span className="text-xs font-medium text-gray-900">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

export default function ReportsPage() {
  const { user } = useAuthStore();
  const { orders } = useOrderStore();
  const [activeTab, setActiveTab] = useState<ReportTab>('overview');
  const [selectedSalesPerson, setSelectedSalesPerson] = useState<string>('all');

  const isAdmin = user?.role === 'Admin';

  // Get all sales persons
  const salesPersons = useMemo(() => {
    return dummyUsers.filter(u => u.role === 'Sales');
  }, []);

  // Filter orders based on user role and selected sales person
  const filteredOrders = useMemo(() => {
    let result = orders.filter(o => !o.isArchived);

    if (!isAdmin && user?.id) {
      result = result.filter(o => o.salesPersonId === user.id);
    } else if (isAdmin && selectedSalesPerson !== 'all') {
      result = result.filter(o => o.salesPersonId === selectedSalesPerson);
    }

    return result;
  }, [orders, user, isAdmin, selectedSalesPerson]);

  // Order status distribution
  const statusData = useMemo(() => {
    const pending = filteredOrders.filter(o => o.status === 'Pending').length;
    const inProgress = filteredOrders.filter(o => o.status === 'InProgress').length;
    const ready = filteredOrders.filter(o => o.status === 'Ready').length;
    const dispatched = filteredOrders.filter(o => o.status === 'Dispatched').length;

    return [
      { name: 'Pending', value: pending, color: '#f59e0b' },
      { name: 'In Progress', value: inProgress, color: '#6366f1' },
      { name: 'Ready', value: ready, color: '#10b981' },
      { name: 'Dispatched', value: dispatched, color: '#6b7280' },
    ];
  }, [filteredOrders]);

  // Calculate client statistics
  const clientStats = useMemo(() => {
    const clientMap = new Map<string, { name: string; orders: number; qty: number; value: number }>();

    filteredOrders.forEach(order => {
      const existing = clientMap.get(order.clientId) || { name: order.clientName, orders: 0, qty: 0, value: 0 };
      const orderValue = order.items?.reduce((sum, item) => sum + (item.rate ? item.quantity * item.rate : 0), 0) || 0;

      clientMap.set(order.clientId, {
        name: order.clientName,
        orders: existing.orders + 1,
        qty: existing.qty + order.totalQuantity,
        value: existing.value + orderValue,
      });
    });

    const sorted = Array.from(clientMap.values()).sort((a, b) => b.value - a.value);

    return {
      all: sorted,
      top5: sorted.slice(0, 5),
      bottom5: sorted.slice(-5).reverse(),
      total: sorted.length,
    };
  }, [filteredOrders]);

  // Calculate product statistics
  const productStats = useMemo(() => {
    const productMap = new Map<string, { name: string; orders: number; qty: number; value: number }>();

    filteredOrders.forEach(order => {
      order.items?.forEach(item => {
        const itemName = item.customItemName || item.itemName || 'Unknown Product';
        const productKey = item.productId || itemName;
        const existing = productMap.get(productKey) || { name: itemName, orders: 0, qty: 0, value: 0 };
        const itemValue = item.rate ? item.quantity * item.rate : 0;

        productMap.set(productKey, {
          name: itemName,
          orders: existing.orders + 1,
          qty: existing.qty + item.quantity,
          value: existing.value + itemValue,
        });
      });
    });

    const sorted = Array.from(productMap.values()).sort((a, b) => b.qty - a.qty);

    return {
      all: sorted,
      top5: sorted.slice(0, 5),
      bottom5: sorted.slice(-5).reverse(),
      total: sorted.length,
    };
  }, [filteredOrders]);

  // Calculate sales person statistics (Admin only)
  const salesPersonStats = useMemo(() => {
    if (!isAdmin) return [];

    const spMap = new Map<string, { name: string; orders: number; qty: number; value: number; clients: Set<string> }>();

    orders.filter(o => !o.isArchived).forEach(order => {
      const existing = spMap.get(order.salesPersonId) || {
        name: order.salesPersonName,
        orders: 0,
        qty: 0,
        value: 0,
        clients: new Set<string>()
      };
      const orderValue = order.items?.reduce((sum, item) => sum + (item.rate ? item.quantity * item.rate : 0), 0) || 0;

      existing.clients.add(order.clientId);
      spMap.set(order.salesPersonId, {
        name: order.salesPersonName,
        orders: existing.orders + 1,
        qty: existing.qty + order.totalQuantity,
        value: existing.value + orderValue,
        clients: existing.clients,
      });
    });

    return Array.from(spMap.entries()).map(([id, data]) => ({
      id,
      name: data.name,
      orders: data.orders,
      qty: data.qty,
      value: data.value,
      clientCount: data.clients.size,
    })).sort((a, b) => b.value - a.value);
  }, [orders, isAdmin]);

  // Overview stats
  const overviewStats = useMemo(() => {
    const totalOrders = filteredOrders.length;
    const totalQty = filteredOrders.reduce((sum, o) => sum + o.totalQuantity, 0);
    const totalValue = filteredOrders.reduce((sum, o) => {
      const orderValue = o.items?.reduce((s, item) => s + (item.rate ? item.quantity * item.rate : 0), 0) || 0;
      return sum + orderValue;
    }, 0);
    const uniqueClients = new Set(filteredOrders.map(o => o.clientId)).size;

    return { totalOrders, totalQty, totalValue, uniqueClients };
  }, [filteredOrders]);

  const tabs: { key: ReportTab; label: string; icon: typeof ChartBarIcon }[] = [
    { key: 'overview', label: 'Overview', icon: ChartBarIcon },
    { key: 'charts', label: 'Charts', icon: PresentationChartBarIcon },
    { key: 'clients', label: 'Clients', icon: UserGroupIcon },
    { key: 'products', label: 'Products', icon: CubeIcon },
    ...(isAdmin ? [{ key: 'salesPerson' as ReportTab, label: 'Sales Team', icon: UserIcon }] : []),
  ];

  const formatCurrency = (value: number) => {
    return `₹${value.toLocaleString('en-IN')}`;
  };

  return (
    <div className="space-y-4 lg:space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg lg:text-2xl font-semibold text-gray-900">Reports</h1>
          <p className="text-xs lg:text-sm text-gray-500">
            {isAdmin ? 'Business Analytics & Insights' : 'Your Sales Analytics'}
          </p>
        </div>
      </div>

      {/* Admin: Sales Person Filter */}
      {isAdmin && (
        <div className="relative lg:max-w-xs">
          <select
            value={selectedSalesPerson}
            onChange={(e) => setSelectedSalesPerson(e.target.value)}
            className="w-full appearance-none bg-white border border-gray-200 rounded-lg px-4 py-2.5 pr-10 text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Sales Persons</option>
            {salesPersons.map(sp => (
              <option key={sp.id} value={sp.id}>{sp.name}</option>
            ))}
          </select>
          <ChevronDownIcon className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto pb-1 -mx-4 px-4 lg:mx-0 lg:px-0">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-1.5 px-3 lg:px-4 py-2 lg:py-2.5 rounded-lg text-xs lg:text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === tab.key
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Card className="p-4 bg-gradient-to-br from-blue-500 to-blue-600 text-white">
              <p className="text-xs opacity-80">Total Orders</p>
              <p className="text-2xl font-bold mt-1">{overviewStats.totalOrders}</p>
            </Card>
            <Card className="p-4 bg-gradient-to-br from-emerald-500 to-green-600 text-white">
              <p className="text-xs opacity-80">Total Value</p>
              <p className="text-xl font-bold mt-1">{formatCurrency(overviewStats.totalValue)}</p>
            </Card>
            <Card className="p-4 bg-gradient-to-br from-purple-500 to-indigo-600 text-white">
              <p className="text-xs opacity-80">Total Quantity</p>
              <p className="text-2xl font-bold mt-1">{overviewStats.totalQty.toLocaleString()}</p>
            </Card>
            <Card className="p-4 bg-gradient-to-br from-amber-500 to-orange-600 text-white">
              <p className="text-xs opacity-80">Unique Clients</p>
              <p className="text-2xl font-bold mt-1">{overviewStats.uniqueClients}</p>
            </Card>
          </div>

          {/* Quick Stats */}
          <Card className="p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Quick Insights</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Top Client</span>
                <span className="text-sm font-medium text-gray-900">
                  {clientStats.top5[0]?.name || '-'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Top Product</span>
                <span className="text-sm font-medium text-gray-900">
                  {productStats.top5[0]?.name || '-'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Avg Order Value</span>
                <span className="text-sm font-medium text-gray-900">
                  {formatCurrency(overviewStats.totalOrders > 0 ? Math.round(overviewStats.totalValue / overviewStats.totalOrders) : 0)}
                </span>
              </div>
            </div>
          </Card>

          {/* Top & Bottom 5 Clients */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="overflow-hidden">
              <div className="p-3 bg-emerald-50 border-b border-emerald-100">
                <div className="flex items-center gap-2">
                  <TrophyIcon className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-sm font-semibold text-emerald-800">Top 5 Clients</h3>
                </div>
              </div>
              <div className="divide-y divide-gray-100">
                {clientStats.top5.length === 0 ? (
                  <p className="p-3 text-sm text-gray-500 text-center">No data</p>
                ) : (
                  clientStats.top5.map((client, index) => (
                    <div key={index} className="p-2.5 flex items-center gap-2">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold ${
                        index === 0 ? 'bg-amber-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-amber-700' : 'bg-gray-300'
                      }`}>
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{client.name}</p>
                      </div>
                      <p className="text-sm font-semibold text-emerald-600">{formatCurrency(client.value)}</p>
                    </div>
                  ))
                )}
              </div>
            </Card>

            <Card className="overflow-hidden">
              <div className="p-3 bg-red-50 border-b border-red-100">
                <div className="flex items-center gap-2">
                  <ArrowTrendingDownIcon className="w-4 h-4 text-red-600" />
                  <h3 className="text-sm font-semibold text-red-800">Bottom 5 Clients</h3>
                </div>
              </div>
              <div className="divide-y divide-gray-100">
                {clientStats.bottom5.length === 0 ? (
                  <p className="p-3 text-sm text-gray-500 text-center">No data</p>
                ) : (
                  clientStats.bottom5.map((client, index) => (
                    <div key={index} className="p-2.5 flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center text-red-600 text-xs font-bold">
                        {clientStats.total - index}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{client.name}</p>
                      </div>
                      <p className="text-sm font-semibold text-red-600">{formatCurrency(client.value)}</p>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>

          {/* Top & Bottom 5 Products */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="overflow-hidden">
              <div className="p-3 bg-blue-50 border-b border-blue-100">
                <div className="flex items-center gap-2">
                  <TrophyIcon className="w-4 h-4 text-blue-600" />
                  <h3 className="text-sm font-semibold text-blue-800">Top 5 Products</h3>
                </div>
              </div>
              <div className="divide-y divide-gray-100">
                {productStats.top5.length === 0 ? (
                  <p className="p-3 text-sm text-gray-500 text-center">No data</p>
                ) : (
                  productStats.top5.map((product, index) => (
                    <div key={index} className="p-2.5 flex items-center gap-2">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold ${
                        index === 0 ? 'bg-amber-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-amber-700' : 'bg-gray-300'
                      }`}>
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
                      </div>
                      <p className="text-sm font-semibold text-blue-600">{product.qty.toLocaleString()} qty</p>
                    </div>
                  ))
                )}
              </div>
            </Card>

            <Card className="overflow-hidden">
              <div className="p-3 bg-orange-50 border-b border-orange-100">
                <div className="flex items-center gap-2">
                  <ArrowTrendingDownIcon className="w-4 h-4 text-orange-600" />
                  <h3 className="text-sm font-semibold text-orange-800">Bottom 5 Products</h3>
                </div>
              </div>
              <div className="divide-y divide-gray-100">
                {productStats.bottom5.length === 0 ? (
                  <p className="p-3 text-sm text-gray-500 text-center">No data</p>
                ) : (
                  productStats.bottom5.map((product, index) => (
                    <div key={index} className="p-2.5 flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 text-xs font-bold">
                        {productStats.total - index}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
                      </div>
                      <p className="text-sm font-semibold text-orange-600">{product.qty.toLocaleString()} qty</p>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Charts Tab */}
      {activeTab === 'charts' && (
        <div className="space-y-4 lg:space-y-6">
          {/* Order Status Donut + Top Clients Bar */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <DonutChart
              data={statusData}
              title="Order Status Distribution"
              centerValue={overviewStats.totalOrders}
              centerLabel="Total Orders"
            />
            <BarChart
              data={clientStats.top5}
              title="Top Clients by Value"
              color="green"
            />
          </div>

          {/* Products Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <BarChart
              data={productStats.top5.map(p => ({ name: p.name, value: p.qty }))}
              title="Top Products by Quantity"
              color="blue"
            />
            <BarChart
              data={productStats.top5.map(p => ({ name: p.name, value: p.value }))}
              title="Top Products by Value"
              color="purple"
            />
          </div>

          {/* Sales Person Performance (Admin only) */}
          {isAdmin && salesPersonStats.length > 0 && (
            <BarChart
              data={salesPersonStats.map(sp => ({ name: sp.name, value: sp.value }))}
              title="Sales Team Performance (by Value)"
              color="amber"
            />
          )}
        </div>
      )}

      {/* Clients Tab */}
      {activeTab === 'clients' && (
        <div className="space-y-4">
          {/* All Clients Table */}
          <Card className="overflow-hidden">
            <div className="p-3 bg-gray-50 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <UserGroupIcon className="w-5 h-5 text-gray-600" />
                  <h3 className="text-sm font-semibold text-gray-800">All Clients ({clientStats.total})</h3>
                </div>
              </div>
            </div>

            {/* Table Header */}
            <div className="hidden lg:grid grid-cols-12 gap-2 px-4 py-2 bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase">
              <div className="col-span-1">#</div>
              <div className="col-span-4">Client Name</div>
              <div className="col-span-2 text-center">Orders</div>
              <div className="col-span-2 text-center">Qty</div>
              <div className="col-span-3 text-right">Value</div>
            </div>

            <div className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
              {clientStats.all.length === 0 ? (
                <p className="p-4 text-sm text-gray-500 text-center">No data available</p>
              ) : (
                clientStats.all.map((client, index) => (
                  <div key={index} className="p-3 lg:px-4 lg:py-3 flex items-center gap-3 lg:grid lg:grid-cols-12 lg:gap-2 hover:bg-gray-50">
                    <div className={`w-8 h-8 lg:w-6 lg:h-6 lg:col-span-1 rounded-full flex items-center justify-center text-white text-xs font-bold ${
                      index === 0 ? 'bg-amber-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-amber-700' : 'bg-gray-300'
                    }`}>
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0 lg:col-span-4">
                      <p className="text-sm font-medium text-gray-900 truncate">{client.name}</p>
                      <p className="text-xs text-gray-500 lg:hidden">{client.orders} orders | Qty: {client.qty}</p>
                    </div>
                    <div className="hidden lg:block lg:col-span-2 text-center text-sm text-gray-700">{client.orders}</div>
                    <div className="hidden lg:block lg:col-span-2 text-center text-sm text-gray-700">{client.qty.toLocaleString()}</div>
                    <div className="text-right lg:col-span-3">
                      <p className={`text-sm font-semibold ${index < 5 ? 'text-emerald-600' : index >= clientStats.total - 5 ? 'text-red-600' : 'text-gray-900'}`}>
                        {formatCurrency(client.value)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      )}

      {/* Products Tab */}
      {activeTab === 'products' && (
        <div className="space-y-4">
          {/* All Products Table */}
          <Card className="overflow-hidden">
            <div className="p-3 bg-gray-50 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CubeIcon className="w-5 h-5 text-gray-600" />
                  <h3 className="text-sm font-semibold text-gray-800">All Products ({productStats.total})</h3>
                </div>
              </div>
            </div>

            {/* Table Header */}
            <div className="hidden lg:grid grid-cols-12 gap-2 px-4 py-2 bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase">
              <div className="col-span-1">#</div>
              <div className="col-span-4">Product Name</div>
              <div className="col-span-2 text-center">Orders</div>
              <div className="col-span-2 text-center">Qty</div>
              <div className="col-span-3 text-right">Value</div>
            </div>

            <div className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
              {productStats.all.length === 0 ? (
                <p className="p-4 text-sm text-gray-500 text-center">No data available</p>
              ) : (
                productStats.all.map((product, index) => (
                  <div key={index} className="p-3 lg:px-4 lg:py-3 flex items-center gap-3 lg:grid lg:grid-cols-12 lg:gap-2 hover:bg-gray-50">
                    <div className={`w-8 h-8 lg:w-6 lg:h-6 lg:col-span-1 rounded-full flex items-center justify-center text-white text-xs font-bold ${
                      index === 0 ? 'bg-amber-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-amber-700' : 'bg-gray-300'
                    }`}>
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0 lg:col-span-4">
                      <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
                      <p className="text-xs text-gray-500 lg:hidden">{product.orders} orders | Qty: {product.qty}</p>
                    </div>
                    <div className="hidden lg:block lg:col-span-2 text-center text-sm text-gray-700">{product.orders}</div>
                    <div className="hidden lg:block lg:col-span-2 text-center text-sm text-gray-700">{product.qty.toLocaleString()}</div>
                    <div className="text-right lg:col-span-3">
                      <p className={`text-sm font-semibold ${index < 5 ? 'text-blue-600' : index >= productStats.total - 5 ? 'text-orange-600' : 'text-gray-900'}`}>
                        {formatCurrency(product.value)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      )}

      {/* Sales Person Tab (Admin Only) */}
      {activeTab === 'salesPerson' && isAdmin && (
        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className="p-3 bg-indigo-50 border-b border-indigo-100">
              <div className="flex items-center gap-2">
                <UserGroupIcon className="w-5 h-5 text-indigo-600" />
                <h3 className="text-sm font-semibold text-indigo-800">Sales Team Performance</h3>
              </div>
            </div>
            <div className="divide-y divide-gray-100">
              {salesPersonStats.length === 0 ? (
                <p className="p-4 text-sm text-gray-500 text-center">No data available</p>
              ) : (
                salesPersonStats.map((sp, index) => (
                  <div key={sp.id} className="p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                        index === 0 ? 'bg-gradient-to-br from-amber-400 to-amber-600' : 'bg-gradient-to-br from-gray-400 to-gray-600'
                      }`}>
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-gray-900">{sp.name}</p>
                        <p className="text-xs text-gray-500">{sp.clientCount} clients handled</p>
                      </div>
                      {index === 0 && (
                        <span className="px-2 py-1 bg-amber-100 text-amber-700 text-xs font-medium rounded-full">
                          Top Performer
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="bg-gray-50 rounded-lg p-2 text-center">
                        <p className="text-lg font-bold text-gray-900">{sp.orders}</p>
                        <p className="text-xs text-gray-500">Orders</p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-2 text-center">
                        <p className="text-lg font-bold text-gray-900">{sp.qty.toLocaleString()}</p>
                        <p className="text-xs text-gray-500">Qty</p>
                      </div>
                      <div className="bg-emerald-50 rounded-lg p-2 text-center">
                        <p className="text-lg font-bold text-emerald-600">{formatCurrency(sp.value)}</p>
                        <p className="text-xs text-gray-500">Value</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
