'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore, useOrderStore, useMasterDataStore } from '@/lib/store';
import Card, { CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

interface OrderItemForm {
  id: string;
  productId: string;
  customItemName: string;
  size: string;
  quantity: number;
  rate: number;
  remark: string;
}

export default function NewOrderPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { addOrder } = useOrderStore();
  const { clients, products } = useMasterDataStore();
  const [loading, setLoading] = useState(false);

  const [clientId, setClientId] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<OrderItemForm[]>([
    { id: '1', productId: '', customItemName: '', size: '', quantity: 1, rate: 0, remark: '' }
  ]);
  const [clientSearch, setClientSearch] = useState('');

  const filteredClients = clientSearch
    ? clients.filter(c =>
        c.name.toLowerCase().includes(clientSearch.toLowerCase()) ||
        c.code?.toLowerCase().includes(clientSearch.toLowerCase())
      )
    : clients;

  const selectedClient = clients.find(c => c.id === clientId);

  const addItem = () => {
    setItems([
      ...items,
      { id: Date.now().toString(), productId: '', customItemName: '', size: '', quantity: 1, rate: 0, remark: '' }
    ]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter(item => item.id !== id));
    }
  };

  const updateItem = (id: string, field: keyof OrderItemForm, value: string | number) => {
    setItems(items.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  // Calculate total
  const totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.rate), 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!clientId || items.some(i => !i.productId || i.quantity < 1)) {
      alert('Please fill in all required fields');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const orderItems = items.map(item => {
        const product = products.find(p => p.id === item.productId);
        const isOther = product?.isOther;

        return {
          id: `oi${Date.now()}-${Math.random()}`,
          productId: item.productId,
          itemName: isOther ? item.customItemName : product?.name || '',
          productCode: product?.code,
          customItemName: isOther ? item.customItemName : undefined,
          size: item.size || undefined,
          quantity: item.quantity,
          rate: item.rate || undefined,
          remark: item.remark || undefined,
          rmStatus: false,
          p1Rewinding: false,
          p2Cutting: false,
          packing: false,
          dispatch: false,
          processStatus: 'Pending' as const,
          isReady: false,
        };
      });

      addOrder({
        orderDate: new Date().toISOString(),
        status: 'Pending',
        notes: notes || undefined,
        isArchived: false,
        clientId,
        clientName: selectedClient?.name || '',
        clientCode: selectedClient?.code,
        salesPersonId: user?.id || '',
        salesPersonName: user?.name || '',
        itemCount: items.length,
        totalQuantity: items.reduce((sum, i) => sum + i.quantity, 0),
        items: orderItems,
      });

      setLoading(false);
      router.push('/orders');
    }, 500);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Client Selection */}
      <Card>
        <CardContent className="p-3 space-y-2">
          <label className="text-sm font-medium text-gray-700">Customer</label>
          {!selectedClient ? (
            <>
              <input
                type="text"
                placeholder="Search customer..."
                value={clientSearch}
                onChange={(e) => setClientSearch(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {clientSearch && (
                <div className="max-h-40 overflow-y-auto border border-gray-200 rounded-lg">
                  {filteredClients.length === 0 ? (
                    <p className="px-3 py-2 text-sm text-gray-500">No customers found</p>
                  ) : (
                    filteredClients.map(client => (
                      <button
                        key={client.id}
                        type="button"
                        onClick={() => {
                          setClientId(client.id);
                          setClientSearch('');
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-gray-50 border-b border-gray-100 last:border-0"
                      >
                        <p className="text-sm font-medium text-gray-900">{client.name}</p>
                        <p className="text-xs text-gray-500">{client.code} | {client.phone}</p>
                      </button>
                    ))
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="p-2 bg-blue-50 rounded-lg flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-900">{selectedClient.name}</p>
                <p className="text-xs text-blue-700">{selectedClient.code}</p>
              </div>
              <button
                type="button"
                onClick={() => setClientId('')}
                className="text-xs text-blue-600 font-medium"
              >
                Change
              </button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Order Items */}
      <Card>
        <CardContent className="p-3 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700">Items</label>
            <Button type="button" variant="ghost" size="sm" onClick={addItem}>
              <PlusIcon className="w-4 h-4 mr-1" />
              Add
            </Button>
          </div>

          {items.map((item, index) => {
            const selectedProduct = products.find(p => p.id === item.productId);
            const isOther = selectedProduct?.isOther;

            return (
              <div key={item.id} className="p-3 bg-gray-50 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-500">Item {index + 1}</span>
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="p-1 text-red-500 hover:bg-red-50 rounded"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <Select
                  value={item.productId}
                  onChange={(e) => updateItem(item.id, 'productId', e.target.value)}
                  options={products.map(p => ({ value: p.id, label: `${p.name}${p.code ? ` (${p.code})` : ''}` }))}
                  placeholder="Select product"
                  required
                />

                {isOther && (
                  <Input
                    placeholder="Custom item name"
                    value={item.customItemName}
                    onChange={(e) => updateItem(item.id, 'customItemName', e.target.value)}
                    required
                  />
                )}

                <div className="grid grid-cols-3 gap-2">
                  <Input
                    placeholder="Size"
                    value={item.size}
                    onChange={(e) => updateItem(item.id, 'size', e.target.value)}
                  />
                  <Input
                    type="number"
                    placeholder="Qty"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updateItem(item.id, 'quantity', parseInt(e.target.value) || 1)}
                    required
                  />
                  <Input
                    type="number"
                    placeholder="Rate"
                    min="0"
                    value={item.rate || ''}
                    onChange={(e) => updateItem(item.id, 'rate', parseInt(e.target.value) || 0)}
                  />
                </div>

                <Input
                  placeholder="Remark (optional)"
                  value={item.remark}
                  onChange={(e) => updateItem(item.id, 'remark', e.target.value)}
                />

                {item.rate > 0 && item.quantity > 0 && (
                  <p className="text-xs text-blue-600 text-right">
                    Amount: ₹{item.quantity * item.rate}
                  </p>
                )}
              </div>
            );
          })}

          {/* Total Amount */}
          {totalAmount > 0 && (
            <div className="pt-2 border-t border-gray-200 flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">Total Amount</span>
              <span className="text-lg font-bold text-blue-600">₹{totalAmount}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Notes */}
      <Card>
        <CardContent className="p-3">
          <label className="text-sm font-medium text-gray-700 block mb-2">Notes (Optional)</label>
          <textarea
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={2}
            placeholder="Special instructions..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </CardContent>
      </Card>

      {/* Submit */}
      <div className="flex gap-2">
        <Button type="button" variant="secondary" className="flex-1" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" className="flex-1" loading={loading} disabled={!clientId}>
          Create
        </Button>
      </div>
    </form>
  );
}
