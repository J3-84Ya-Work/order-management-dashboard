'use client';

import { useState, useMemo } from 'react';
import { useOrderStore, useProductionStore } from '@/lib/store';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import {
  CheckCircleIcon,
  XCircleIcon,
  CalendarIcon,
  CogIcon,
  ChatBubbleLeftIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  FunnelIcon,
  ClockIcon,
  CubeIcon,
  TruckIcon,
  CheckIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { PendingOrderItem } from '@/types';

type FilterType = 'all' | 'rm' | 'p1' | 'p2' | 'packing' | 'ready';

type ProcessStage = 'pending' | 'rm' | 'p1' | 'p2' | 'packing' | 'dispatch';

export default function ProductionPage() {
  const { orders } = useOrderStore();
  const { toggleProcess, updateNeedDate, updateRemark, updateItemStage } = useProductionStore();
  const [dateModalItem, setDateModalItem] = useState<{ orderId: string; itemId: string } | null>(null);
  const [remarkModalItem, setRemarkModalItem] = useState<{ orderId: string; itemId: string; remark: string } | null>(null);
  const [newDate, setNewDate] = useState('');
  const [newRemark, setNewRemark] = useState('');
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  // Get pending items from orders
  const pendingItems = useMemo(() => {
    const items: PendingOrderItem[] = [];

    orders
      .filter(order => !order.isArchived && order.status !== 'Dispatched')
      .forEach(order => {
        order.items?.forEach(item => {
          if (!item.dispatch) {
            items.push({
              ...item,
              orderId: order.id,
              orderNumber: order.orderNumber,
              orderDate: order.orderDate,
              clientName: order.clientName,
              salesPersonName: order.salesPersonName,
            } as PendingOrderItem);
          }
        });
      });

    return items;
  }, [orders]);

  // KPIs
  const kpis = useMemo(() => {
    const total = pendingItems.length;
    const rmPending = pendingItems.filter(i => !i.rmStatus).length;
    const p1Pending = pendingItems.filter(i => i.rmStatus && !i.p1Rewinding).length;
    const p2Pending = pendingItems.filter(i => i.p1Rewinding && !i.p2Cutting).length;
    const packingPending = pendingItems.filter(i => i.p2Cutting && !i.packing).length;
    const readyToDispatch = pendingItems.filter(i => i.packing && !i.dispatch).length;

    return { total, rmPending, p1Pending, p2Pending, packingPending, readyToDispatch };
  }, [pendingItems]);

  // Filtered items
  const filteredItems = useMemo(() => {
    switch (activeFilter) {
      case 'rm':
        return pendingItems.filter(i => !i.rmStatus);
      case 'p1':
        return pendingItems.filter(i => i.rmStatus && !i.p1Rewinding);
      case 'p2':
        return pendingItems.filter(i => i.p1Rewinding && !i.p2Cutting);
      case 'packing':
        return pendingItems.filter(i => i.p2Cutting && !i.packing);
      case 'ready':
        return pendingItems.filter(i => i.packing && !i.dispatch);
      default:
        return pendingItems;
    }
  }, [pendingItems, activeFilter]);

  const toggleExpand = (itemKey: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemKey)) {
      newExpanded.delete(itemKey);
    } else {
      newExpanded.add(itemKey);
    }
    setExpandedItems(newExpanded);
  };

  const handleDateSave = () => {
    if (dateModalItem && newDate) {
      updateNeedDate(dateModalItem.orderId, dateModalItem.itemId, newDate);
      setDateModalItem(null);
      setNewDate('');
    }
  };

  const handleRemarkSave = () => {
    if (remarkModalItem) {
      updateRemark(remarkModalItem.orderId, remarkModalItem.itemId, newRemark);
      setRemarkModalItem(null);
      setNewRemark('');
    }
  };

  const getItemStatus = (item: PendingOrderItem) => {
    if (item.packing) return { label: 'Ready', color: 'bg-green-100 text-green-700', border: 'border-l-green-500' };
    if (item.p2Cutting) return { label: 'Packing', color: 'bg-purple-100 text-purple-700', border: 'border-l-purple-500' };
    if (item.p1Rewinding) return { label: 'Cutting', color: 'bg-blue-100 text-blue-700', border: 'border-l-blue-500' };
    if (item.rmStatus) return { label: 'Rewinding', color: 'bg-yellow-100 text-yellow-700', border: 'border-l-yellow-500' };
    return { label: 'Pending', color: 'bg-gray-100 text-gray-600', border: 'border-l-gray-400' };
  };

  const getCurrentStage = (item: PendingOrderItem): ProcessStage => {
    if (item.dispatch) return 'dispatch';
    if (item.packing) return 'packing';
    if (item.p2Cutting) return 'p2';
    if (item.p1Rewinding) return 'p1';
    if (item.rmStatus) return 'rm';
    return 'pending';
  };

  const handleStageChange = (orderId: string, itemId: string, stage: ProcessStage) => {
    updateItemStage(orderId, itemId, stage);
  };

  const ProcessCheckbox = ({
    checked,
    label,
    onClick,
    color = 'blue'
  }: {
    checked: boolean;
    label: string;
    onClick: () => void;
    color?: 'blue' | 'green' | 'yellow' | 'purple' | 'red';
  }) => {
    const colors = {
      blue: { bg: 'bg-blue-100', text: 'text-blue-700', check: 'text-blue-600' },
      green: { bg: 'bg-green-100', text: 'text-green-700', check: 'text-green-600' },
      yellow: { bg: 'bg-yellow-100', text: 'text-yellow-700', check: 'text-yellow-600' },
      purple: { bg: 'bg-purple-100', text: 'text-purple-700', check: 'text-purple-600' },
      red: { bg: 'bg-red-100', text: 'text-red-700', check: 'text-red-600' },
    };
    const c = colors[color];

    return (
      <button
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors ${
          checked ? c.bg : 'bg-gray-100 hover:bg-gray-200'
        }`}
      >
        {checked ? (
          <CheckCircleIcon className={`w-4 h-4 ${c.check}`} />
        ) : (
          <XCircleIcon className="w-4 h-4 text-gray-300" />
        )}
        <span className={`text-xs font-medium ${checked ? c.text : 'text-gray-400'}`}>
          {label}
        </span>
      </button>
    );
  };

  const filters: { key: FilterType; label: string; count: number; icon: React.ElementType }[] = [
    { key: 'all', label: 'All', count: kpis.total, icon: CubeIcon },
    { key: 'rm', label: 'RM', count: kpis.rmPending, icon: ClockIcon },
    { key: 'p1', label: 'P1', count: kpis.p1Pending, icon: CogIcon },
    { key: 'p2', label: 'P2', count: kpis.p2Pending, icon: CogIcon },
    { key: 'packing', label: 'Pack', count: kpis.packingPending, icon: CubeIcon },
    { key: 'ready', label: 'Ready', count: kpis.readyToDispatch, icon: TruckIcon },
  ];

  return (
    <div className="space-y-4">
      {/* KPIs */}
      <div className="grid grid-cols-3 gap-2">
        <Card className="p-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <CubeIcon className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <p className="text-lg font-bold text-gray-900">{kpis.total}</p>
              <p className="text-[10px] text-gray-500">Total</p>
            </div>
          </div>
        </Card>
        <Card className="p-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
              <ClockIcon className="w-4 h-4 text-yellow-600" />
            </div>
            <div>
              <p className="text-lg font-bold text-gray-900">{kpis.rmPending + kpis.p1Pending + kpis.p2Pending}</p>
              <p className="text-[10px] text-gray-500">Processing</p>
            </div>
          </div>
        </Card>
        <Card className="p-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckIcon className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <p className="text-lg font-bold text-gray-900">{kpis.readyToDispatch}</p>
              <p className="text-[10px] text-gray-500">Ready</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 -mx-4 px-4">
        <FunnelIcon className="w-4 h-4 text-gray-400 flex-shrink-0 mr-1" />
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

      {/* Items Count */}
      <p className="text-xs text-gray-500">{filteredItems.length} items</p>

      {/* Items List */}
      <div className="space-y-2">
        {filteredItems.length === 0 ? (
          <Card className="p-8 text-center">
            <CogIcon className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500 text-sm">No items to process</p>
          </Card>
        ) : (
          filteredItems.map((item) => {
            const itemKey = `${item.orderId}-${item.id}`;
            const isExpanded = expandedItems.has(itemKey);
            const status = getItemStatus(item);

            return (
              <Card
                key={itemKey}
                className={`overflow-hidden transition-all ${isExpanded ? `border-l-4 ${status.border}` : ''}`}
                onClick={() => toggleExpand(itemKey)}
              >
                {/* Collapsed View - Always visible */}
                <div className="p-3 cursor-pointer">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-medium text-blue-600">{item.orderNumber}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${status.color}`}>
                          {status.label}
                        </span>
                      </div>
                      <p className="font-medium text-gray-900 text-sm truncate">
                        {item.customItemName || item.itemName}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">{item.clientName}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <div className="text-right">
                        <p className="text-sm font-semibold text-gray-900">Qty: {item.quantity}</p>
                        <p className="text-xs text-gray-500">{format(new Date(item.orderDate), 'MMM d')}</p>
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
                    {/* Item Details */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-gray-50 rounded-lg p-2">
                        <p className="text-gray-500">Size</p>
                        <p className="font-medium text-gray-900">{item.size || '-'}</p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-2">
                        <p className="text-gray-500">Rate</p>
                        <p className="font-medium text-gray-900">{item.rate ? `₹${item.rate}` : '-'}</p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-2">
                        <p className="text-gray-500">Need Date</p>
                        <p className="font-medium text-gray-900">
                          {item.needDate ? format(new Date(item.needDate), 'MMM d, yyyy') : '-'}
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-2">
                        <p className="text-gray-500">Sales Person</p>
                        <p className="font-medium text-gray-900">{item.salesPersonName}</p>
                      </div>
                    </div>

                    {/* Remark */}
                    {item.remark && (
                      <div className="bg-orange-50 rounded-lg p-2 text-xs">
                        <p className="text-orange-600 font-medium mb-0.5">Remark</p>
                        <p className="text-gray-700">{item.remark}</p>
                      </div>
                    )}

                    {/* Status Dropdown */}
                    <div className="bg-gray-50 rounded-lg p-3">
                      <label className="block text-xs font-medium text-gray-600 mb-2">Update Status</label>
                      <select
                        value={getCurrentStage(item)}
                        onChange={(e) => handleStageChange(item.orderId, item.id, e.target.value as ProcessStage)}
                        className="w-full px-3 py-2.5 text-sm font-medium border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                      >
                        <option value="pending">Pending - Not Started</option>
                        <option value="rm">RM - Raw Material Ready</option>
                        <option value="p1">P1 - Rewinding</option>
                        <option value="p2">P2 - Cutting</option>
                        <option value="packing">Packing</option>
                        <option value="dispatch">Dispatched</option>
                      </select>
                    </div>

                    {/* Process Progress Bar */}
                    <div className="flex items-center gap-1">
                      <ProcessCheckbox
                        checked={item.rmStatus}
                        label="RM"
                        onClick={() => toggleProcess(item.orderId, item.id, 'rmStatus')}
                        color="yellow"
                      />
                      <ProcessCheckbox
                        checked={item.p1Rewinding}
                        label="P1"
                        onClick={() => toggleProcess(item.orderId, item.id, 'p1Rewinding')}
                        color="blue"
                      />
                      <ProcessCheckbox
                        checked={item.p2Cutting}
                        label="P2"
                        onClick={() => toggleProcess(item.orderId, item.id, 'p2Cutting')}
                        color="purple"
                      />
                      <ProcessCheckbox
                        checked={item.packing}
                        label="Pack"
                        onClick={() => toggleProcess(item.orderId, item.id, 'packing')}
                        color="green"
                      />
                      <ProcessCheckbox
                        checked={item.dispatch}
                        label="Done"
                        onClick={() => toggleProcess(item.orderId, item.id, 'dispatch')}
                        color="red"
                      />
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-2 border-t border-gray-100">
                      <button
                        onClick={() => {
                          setDateModalItem({ orderId: item.orderId, itemId: item.id });
                          setNewDate(item.needDate || '');
                        }}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-blue-50 text-blue-600 text-xs font-medium"
                      >
                        <CalendarIcon className="w-4 h-4" />
                        {item.needDate ? 'Change Date' : 'Set Date'}
                      </button>

                      <button
                        onClick={() => {
                          setRemarkModalItem({ orderId: item.orderId, itemId: item.id, remark: item.remark || '' });
                          setNewRemark(item.remark || '');
                        }}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium ${
                          item.remark ? 'bg-orange-50 text-orange-600' : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        <ChatBubbleLeftIcon className="w-4 h-4" />
                        {item.remark ? 'Edit Remark' : 'Add Remark'}
                      </button>
                    </div>
                  </div>
                )}
              </Card>
            );
          })
        )}
      </div>

      {/* Need Date Modal */}
      <Modal
        isOpen={!!dateModalItem}
        onClose={() => {
          setDateModalItem(null);
          setNewDate('');
        }}
        title="Set Need Date"
      >
        <div className="space-y-4">
          <Input
            type="date"
            label="Need Date"
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
          />
          <div className="flex gap-3">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => {
                setDateModalItem(null);
                setNewDate('');
              }}
            >
              Cancel
            </Button>
            <Button className="flex-1" onClick={handleDateSave}>
              Save
            </Button>
          </div>
        </div>
      </Modal>

      {/* Remark Modal */}
      <Modal
        isOpen={!!remarkModalItem}
        onClose={() => {
          setRemarkModalItem(null);
          setNewRemark('');
        }}
        title="Add Remark"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Remark</label>
            <textarea
              value={newRemark}
              onChange={(e) => setNewRemark(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter remark..."
            />
          </div>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => {
                setRemarkModalItem(null);
                setNewRemark('');
              }}
            >
              Cancel
            </Button>
            <Button className="flex-1" onClick={handleRemarkSave}>
              Save
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
