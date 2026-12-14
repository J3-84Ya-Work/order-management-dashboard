'use client';

import { useParams, useRouter } from 'next/navigation';
import { useOrderStore } from '@/lib/store';
import Card, { CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge, { getStatusBadgeVariant } from '@/components/ui/Badge';
import { ArrowLeftIcon, CheckCircleIcon, XCircleIcon, DocumentArrowDownIcon } from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { generateOrderPDF } from '@/lib/generateOrderPDF';

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { getOrderById } = useOrderStore();

  const order = getOrderById(params.id as string);

  if (!order) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Order not found</p>
        <Button variant="ghost" className="mt-4" onClick={() => router.push('/orders')}>
          Back to Orders
        </Button>
      </div>
    );
  }

  const handleDownloadPDF = () => {
    generateOrderPDF(order);
  };

  // Calculate total amount
  const totalAmount = order.items?.reduce((sum, item) => {
    return sum + (item.rate ? item.quantity * item.rate : 0);
  }, 0) || 0;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-gray-900">{order.orderNumber}</h1>
              <Badge variant={getStatusBadgeVariant(order.status)} className="text-xs">
                {order.status === 'InProgress' ? 'Progress' : order.status}
              </Badge>
            </div>
            <p className="text-xs text-gray-500">{format(new Date(order.orderDate), 'MMM d, yyyy')}</p>
          </div>
        </div>
        <Button size="sm" variant="secondary" onClick={handleDownloadPDF}>
          <DocumentArrowDownIcon className="w-4 h-4 mr-1" />
          PDF
        </Button>
      </div>

      {/* Order Info */}
      <Card>
        <CardContent className="p-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-gray-500">Client</p>
              <p className="text-sm font-medium text-gray-900">{order.clientName}</p>
              {order.clientCode && <p className="text-xs text-gray-500">{order.clientCode}</p>}
            </div>
            <div>
              <p className="text-xs text-gray-500">Sales Person</p>
              <p className="text-sm font-medium text-gray-900">{order.salesPersonName}</p>
            </div>
          </div>
          {order.notes && (
            <div className="mt-3 pt-3 border-t border-gray-100">
              <p className="text-xs text-gray-500">Notes</p>
              <p className="text-sm text-gray-700">{order.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Order Items */}
      <Card>
        <div className="px-3 py-2 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900">
            Items ({order.items?.length || 0})
          </h3>
        </div>
        <div className="divide-y divide-gray-100">
          {order.items?.map((item) => (
            <div key={item.id} className="p-3">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {item.customItemName || item.itemName}
                    </p>
                    <Badge variant={getStatusBadgeVariant(item.processStatus)} className="text-xs flex-shrink-0">
                      {item.processStatus}
                    </Badge>
                  </div>
                  {item.productCode && (
                    <p className="text-xs text-gray-500">Code: {item.productCode}</p>
                  )}
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-gray-900">{item.quantity}</p>
                  {item.rate && <p className="text-xs text-gray-500">₹{item.rate}</p>}
                </div>
              </div>

              {/* Item Details */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {item.size && (
                  <span className="px-2 py-0.5 bg-gray-100 rounded text-gray-600">Size: {item.size}</span>
                )}
                {item.rate && (
                  <span className="px-2 py-0.5 bg-blue-50 rounded text-blue-600">
                    Amt: ₹{item.quantity * item.rate}
                  </span>
                )}
                {item.needDate && (
                  <span className="px-2 py-0.5 bg-yellow-50 rounded text-yellow-600">
                    Need: {format(new Date(item.needDate), 'MMM d')}
                  </span>
                )}
              </div>

              {/* Process Status */}
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <ProcessBadge label="RM" done={item.rmStatus} />
                <ProcessBadge label="P1" done={item.p1Rewinding} />
                <ProcessBadge label="P2" done={item.p2Cutting} />
                <ProcessBadge label="Pack" done={item.packing} />
                <ProcessBadge label="Disp" done={item.dispatch} />
              </div>

              {/* Remark */}
              {item.remark && (
                <p className="text-xs text-orange-600 mt-2 italic">Remark: {item.remark}</p>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Summary */}
      <Card>
        <CardContent className="p-3">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-xs text-gray-500">Items</p>
              <p className="text-lg font-bold text-gray-900">{order.itemCount}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Total Qty</p>
              <p className="text-lg font-bold text-gray-900">{order.totalQuantity}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Amount</p>
              <p className="text-lg font-bold text-blue-600">₹{totalAmount}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ProcessBadge({ label, done }: { label: string; done: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs ${
      done ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'
    }`}>
      {done ? (
        <CheckCircleIcon className="w-3 h-3" />
      ) : (
        <XCircleIcon className="w-3 h-3" />
      )}
      {label}
    </span>
  );
}
