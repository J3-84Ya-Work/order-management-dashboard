'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useAuthStore, useOrderStore } from '@/lib/store';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge, { getStatusBadgeVariant } from '@/components/ui/Badge';
import {
  PlusIcon,
  MagnifyingGlassIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  DocumentArrowDownIcon,
  ClipboardDocumentListIcon,
  ClockIcon,
  CheckCircleIcon,
  CalendarIcon,
  UserIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { generateOrderPDF } from '@/lib/generateOrderPDF';
import { Order } from '@/types';

type FilterType = 'all' | 'pending' | 'progress' | 'ready' | 'dispatched';

export default function OrdersPage() {
  const { user } = useAuthStore();
  const { getOrders } = useOrderStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [expandedOrders, setExpandedOrders] = useState<Set<string>>(new Set());

  const allOrders = useMemo(() => {
    return getOrders(user?.id, user?.role);
  }, [getOrders, user]);

  // KPIs
  const kpis = useMemo(() => {
    const total = allOrders.length;
    const pending = allOrders.filter(o => o.status === 'Pending').length;
    const inProgress = allOrders.filter(o => o.status === 'InProgress').length;
    const ready = allOrders.filter(o => o.status === 'Ready').length;
    const dispatched = allOrders.filter(o => o.status === 'Dispatched').length;
    const totalQty = allOrders.reduce((sum, o) => sum + o.totalQuantity, 0);

    return { total, pending, inProgress, ready, dispatched, totalQty };
  }, [allOrders]);

  // Filtered orders
  const orders = useMemo(() => {
    let result = allOrders;

    // Apply search
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        o =>
          o.orderNumber.toLowerCase().includes(term) ||
          o.clientName.toLowerCase().includes(term)
      );
    }

    // Apply status filter
    switch (activeFilter) {
      case 'pending':
        result = result.filter(o => o.status === 'Pending');
        break;
      case 'progress':
        result = result.filter(o => o.status === 'InProgress');
        break;
      case 'ready':
        result = result.filter(o => o.status === 'Ready');
        break;
      case 'dispatched':
        result = result.filter(o => o.status === 'Dispatched');
        break;
    }

    return result;
  }, [allOrders, searchTerm, activeFilter]);

  const toggleExpand = (orderId: string) => {
    const newExpanded = new Set(expandedOrders);
    if (newExpanded.has(orderId)) {
      newExpanded.delete(orderId);
    } else {
      newExpanded.add(orderId);
    }
    setExpandedOrders(newExpanded);
  };

  const handleDownloadPDF = (e: React.MouseEvent, order: Order) => {
    e.stopPropagation();
    generateOrderPDF(order);
  };

  const filters: { key: FilterType; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: kpis.total },
    { key: 'pending', label: 'Pending', count: kpis.pending },
    { key: 'progress', label: 'Progress', count: kpis.inProgress },
    { key: 'ready', label: 'Ready', count: kpis.ready },
    { key: 'dispatched', label: 'Done', count: kpis.dispatched },
  ];

  const getProcessStatus = (item: NonNullable<Order['items']>[0]) => {
    if (item.dispatch) return { label: 'Dispatched', color: 'bg-gray-100 text-gray-600' };
    if (item.packing) return { label: 'Ready', color: 'bg-green-100 text-green-700' };
    if (item.p2Cutting) return { label: 'Packing', color: 'bg-purple-100 text-purple-700' };
    if (item.p1Rewinding) return { label: 'Cutting', color: 'bg-blue-100 text-blue-700' };
    if (item.rmStatus) return { label: 'Rewinding', color: 'bg-yellow-100 text-yellow-700' };
    return { label: 'Pending', color: 'bg-gray-100 text-gray-500' };
  };

  const getStatusBorderColor = (status: Order['status']) => {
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
      {/* KPIs */}
      <div className="grid grid-cols-3 gap-2">
        <Card className="p-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <ClipboardDocumentListIcon className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <p className="text-lg font-bold text-gray-900">{kpis.total}</p>
              <p className="text-[10px] text-gray-500">Orders</p>
            </div>
          </div>
        </Card>
        <Card className="p-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
              <ClockIcon className="w-4 h-4 text-yellow-600" />
            </div>
            <div>
              <p className="text-lg font-bold text-gray-900">{kpis.pending + kpis.inProgress}</p>
              <p className="text-[10px] text-gray-500">Active</p>
            </div>
          </div>
        </Card>
        <Card className="p-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircleIcon className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <p className="text-lg font-bold text-gray-900">{kpis.ready}</p>
              <p className="text-[10px] text-gray-500">Ready</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Action Bar */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{kpis.totalQty} total qty</p>
        {(user?.role === 'Sales' || user?.role === 'Admin') && (
          <Link href="/orders/new">
            <Button size="sm">
              <PlusIcon className="w-4 h-4 mr-1" />
              New
            </Button>
          </Link>
        )}
      </div>

      {/* Search */}
      <div className="relative">
        <MagnifyingGlassIcon className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search orders..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Filters */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 -mx-4 px-4">
        {filters.map((filter) => (
          <button
            key={filter.key}
            onClick={() => setActiveFilter(filter.key)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              activeFilter === filter.key
                ? 'bg-gray-900 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {filter.label}
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
              activeFilter === filter.key ? 'bg-white/20' : 'bg-gray-200'
            }`}>
              {filter.count}
            </span>
          </button>
        ))}
      </div>

      {/* Orders List */}
      <div className="space-y-2">
        {orders.length === 0 ? (
          <Card className="p-8 text-center">
            <ClipboardDocumentListIcon className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500">No orders found</p>
          </Card>
        ) : (
          orders.map((order) => {
            const isExpanded = expandedOrders.has(order.id);
            const borderColor = getStatusBorderColor(order.status);

            return (
              <Card
                key={order.id}
                className={`overflow-hidden transition-all ${isExpanded ? `border-l-4 ${borderColor}` : ''}`}
                onClick={() => toggleExpand(order.id)}
              >
                {/* Collapsed View */}
                <div className="p-3 cursor-pointer">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-gray-900 text-sm">{order.orderNumber}</span>
                        <Badge variant={getStatusBadgeVariant(order.status)} className="text-xs">
                          {order.status === 'InProgress' ? 'Progress' : order.status}
                        </Badge>
                      </div>
                      <p className="text-gray-700 text-sm truncate">{order.clientName}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {order.itemCount} items | Qty: {order.totalQuantity}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <div className="text-right">
                        <p className="text-xs font-medium text-gray-900">
                          {format(new Date(order.orderDate), 'MMM d')}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">{order.salesPersonName.split(' ')[0]}</p>
                      </div>
                      {isExpanded ? (
                        <ChevronUpIcon className="w-5 h-5 text-gray-400" />
                      ) : (
                        <ChevronDownIcon className="w-5 h-5 text-gray-400" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Expanded View */}
                {isExpanded && (
                  <div className="px-3 pb-3 border-t border-gray-100 pt-3 space-y-3" onClick={(e) => e.stopPropagation()}>
                    {/* Order Details */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-gray-50 rounded-lg p-2">
                        <div className="flex items-center gap-1 text-gray-500 mb-0.5">
                          <CalendarIcon className="w-3 h-3" />
                          <span>Order Date</span>
                        </div>
                        <p className="font-medium text-gray-900">
                          {format(new Date(order.orderDate), 'dd MMM yyyy')}
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-2">
                        <div className="flex items-center gap-1 text-gray-500 mb-0.5">
                          <UserIcon className="w-3 h-3" />
                          <span>Sales Person</span>
                        </div>
                        <p className="font-medium text-gray-900">{order.salesPersonName}</p>
                      </div>
                    </div>

                    {/* Client Info */}
                    {order.clientCode && (
                      <div className="bg-blue-50 rounded-lg p-2 text-xs">
                        <p className="text-blue-600 font-medium">Client: {order.clientName}</p>
                        <p className="text-blue-500">Code: {order.clientCode}</p>
                      </div>
                    )}

                    {/* Notes */}
                    {order.notes && (
                      <div className="bg-orange-50 rounded-lg p-2 text-xs">
                        <p className="text-orange-600 font-medium mb-0.5">Notes</p>
                        <p className="text-gray-700">{order.notes}</p>
                      </div>
                    )}

                    {/* Items List */}
                    <div>
                      <p className="text-xs font-medium text-gray-700 mb-2">Items ({order.itemCount})</p>
                      <div className="space-y-2">
                        {order.items?.map((item, index) => {
                          const status = getProcessStatus(item);
                          return (
                            <div key={item.id} className="bg-gray-50 rounded-lg p-2">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="text-xs text-gray-400">#{index + 1}</span>
                                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${status.color}`}>
                                      {status.label}
                                    </span>
                                  </div>
                                  <p className="text-sm font-medium text-gray-900 truncate">
                                    {item.customItemName || item.itemName}
                                  </p>
                                  <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1 text-xs text-gray-500">
                                    {item.size && <span>Size: {item.size}</span>}
                                    <span>Qty: {item.quantity}</span>
                                    {item.rate && <span>Rate: ₹{item.rate}</span>}
                                  </div>
                                  {item.remark && (
                                    <p className="text-xs text-orange-600 mt-1">Remark: {item.remark}</p>
                                  )}
                                </div>
                                {item.rate && (
                                  <div className="text-right flex-shrink-0">
                                    <p className="text-sm font-semibold text-gray-900">
                                      ₹{(item.quantity * item.rate).toLocaleString('en-IN')}
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Total */}
                    {order.items?.some(i => i.rate) && (
                      <div className="flex items-center justify-between py-2 border-t border-gray-200">
                        <span className="text-sm font-medium text-gray-700">Total Amount</span>
                        <span className="text-lg font-bold text-gray-900">
                          ₹{order.items?.reduce((sum, i) => sum + (i.rate ? i.quantity * i.rate : 0), 0).toLocaleString('en-IN')}
                        </span>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-2 pt-2 border-t border-gray-100">
                      <Button
                        size="sm"
                        variant="secondary"
                        className="flex-1"
                        onClick={(e) => handleDownloadPDF(e, order)}
                      >
                        <DocumentArrowDownIcon className="w-4 h-4 mr-1" />
                        Download PDF
                      </Button>
                      <Link href={`/orders/${order.id}`} className="flex-1" onClick={(e) => e.stopPropagation()}>
                        <Button size="sm" className="w-full">
                          View Details
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
