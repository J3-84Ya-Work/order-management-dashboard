'use client';

import { useState } from 'react';
import { useMasterDataStore } from '@/lib/store';
import { Client, Product } from '@/types';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import { PlusIcon, PencilIcon, TrashIcon, MagnifyingGlassIcon, PhoneIcon, UserGroupIcon, CubeIcon } from '@heroicons/react/24/outline';

type Tab = 'customers' | 'products';

export default function MasterPage() {
  const [activeTab, setActiveTab] = useState<Tab>('customers');

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex bg-gray-100 p-1 rounded-lg">
        <button
          onClick={() => setActiveTab('customers')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-md text-sm font-medium transition-all ${
            activeTab === 'customers'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <UserGroupIcon className="w-4 h-4" />
          Customers
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-md text-sm font-medium transition-all ${
            activeTab === 'products'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <CubeIcon className="w-4 h-4" />
          Products
        </button>
      </div>

      {/* Content */}
      {activeTab === 'customers' ? <CustomersTab /> : <ProductsTab />}
    </div>
  );
}

// ============ CUSTOMERS TAB ============
function CustomersTab() {
  const { clients, addClient, updateClient, deleteClient } = useMasterDataStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    phone: '',
    email: '',
  });

  const filteredClients = clients.filter(c => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return c.name.toLowerCase().includes(query) ||
           c.code?.toLowerCase().includes(query) ||
           c.phone?.includes(query);
  });

  const openAddModal = () => {
    setEditingClient(null);
    setFormData({ name: '', code: '', phone: '', email: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (client: Client) => {
    setEditingClient(client);
    setFormData({
      name: client.name,
      code: client.code || '',
      phone: client.phone || '',
      email: client.email || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingClient) {
      updateClient(editingClient.id, formData);
    } else {
      addClient(formData);
    }
    setIsModalOpen(false);
    setFormData({ name: '', code: '', phone: '', email: '' });
  };

  const handleDelete = (id: string) => {
    deleteClient(id);
    setDeleteConfirm(null);
  };

  return (
    <div className="space-y-4">
      {/* Action Bar */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{filteredClients.length} customers</p>
        <Button size="sm" onClick={openAddModal}>
          <PlusIcon className="w-4 h-4 mr-1" />
          Add
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search customers..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Customers List */}
      <div className="space-y-2">
        {filteredClients.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center border border-gray-200">
            <UserGroupIcon className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500">No customers found</p>
          </div>
        ) : (
          filteredClients.map((client) => (
            <div
              key={client.id}
              className="bg-white rounded-xl p-3 border border-gray-200 flex items-center justify-between"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-900 text-sm">{client.name}</span>
                  {client.code && (
                    <span className="px-1.5 py-0.5 text-xs bg-gray-100 text-gray-600 rounded font-mono">
                      {client.code}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 mt-0.5">
                  {client.phone && (
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <PhoneIcon className="w-3 h-3" />
                      {client.phone}
                    </span>
                  )}
                  {client.email && (
                    <span className="text-xs text-gray-500 truncate">{client.email}</span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => openEditModal(client)}
                  className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <PencilIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeleteConfirm(client.id)}
                  className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingClient ? 'Edit Customer' : 'Add Customer'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="code"
            label="Customer Code"
            placeholder="e.g., ABC001"
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
          />
          <Input
            id="name"
            label="Customer Name"
            placeholder="e.g., ABC Industries"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <Input
            id="phone"
            label="Phone Number"
            type="tel"
            placeholder="e.g., 9876543210"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
          <Input
            id="email"
            label="Email"
            type="email"
            placeholder="e.g., contact@company.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              {editingClient ? 'Update' : 'Add'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Customer"
      >
        <p className="text-gray-600 mb-4 text-sm">
          Are you sure you want to delete this customer?
        </p>
        <div className="flex gap-3">
          <Button type="button" variant="secondary" onClick={() => setDeleteConfirm(null)} className="flex-1">
            Cancel
          </Button>
          <Button type="button" variant="danger" onClick={() => deleteConfirm && handleDelete(deleteConfirm)} className="flex-1">
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}

// ============ PRODUCTS TAB ============
function ProductsTab() {
  const { products, addProduct, updateProduct, deleteProduct } = useMasterDataStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    isOther: false,
  });

  const filteredProducts = products.filter(p => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return p.name.toLowerCase().includes(query) ||
           p.code?.toLowerCase().includes(query);
  });

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({ name: '', code: '', description: '', isOther: false });
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      code: product.code || '',
      description: product.description || '',
      isOther: product.isOther,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      updateProduct(editingProduct.id, formData);
    } else {
      addProduct(formData);
    }
    setIsModalOpen(false);
    setFormData({ name: '', code: '', description: '', isOther: false });
  };

  const handleDelete = (id: string) => {
    deleteProduct(id);
    setDeleteConfirm(null);
  };

  return (
    <div className="space-y-4">
      {/* Action Bar */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{filteredProducts.length} products</p>
        <Button size="sm" onClick={openAddModal}>
          <PlusIcon className="w-4 h-4 mr-1" />
          Add
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search products..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Products List */}
      <div className="space-y-2">
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center border border-gray-200">
            <CubeIcon className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500">No products found</p>
          </div>
        ) : (
          filteredProducts.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-xl p-3 border border-gray-200 flex items-center justify-between"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-900 text-sm">{product.name}</span>
                  {product.isOther && (
                    <span className="px-1.5 py-0.5 text-xs bg-yellow-100 text-yellow-700 rounded">Custom</span>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  {product.code || 'No code'} {product.description && `| ${product.description}`}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => openEditModal(product)}
                  className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <PencilIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeleteConfirm(product.id)}
                  className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'Edit Product' : 'Add Product'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="code"
            label="Product Code"
            placeholder="e.g., CB-S"
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
          />
          <Input
            id="name"
            label="Product Name"
            placeholder="e.g., Corrugated Box - Small"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              id="description"
              placeholder="Product description..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isOther"
              checked={formData.isOther}
              onChange={(e) => setFormData({ ...formData, isOther: e.target.checked })}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label htmlFor="isOther" className="text-sm text-gray-700">
              Custom/Other item
            </label>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              {editingProduct ? 'Update' : 'Add'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Product"
      >
        <p className="text-gray-600 mb-4 text-sm">
          Are you sure you want to delete this product?
        </p>
        <div className="flex gap-3">
          <Button type="button" variant="secondary" onClick={() => setDeleteConfirm(null)} className="flex-1">
            Cancel
          </Button>
          <Button type="button" variant="danger" onClick={() => deleteConfirm && handleDelete(deleteConfirm)} className="flex-1">
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}
