import { Client, Product, Order, User, DashboardKPIs, PendingOrderItem } from '@/types';

// Dummy Users
export const dummyUsers: User[] = [
  { id: '1', name: 'Admin User', email: 'admin@demo.com', role: 'Admin', tenantId: 'tenant-1' },
  { id: '2', name: 'Rahul Sharma', email: 'rahul@demo.com', role: 'Sales', tenantId: 'tenant-1' },
  { id: '3', name: 'Priya Patel', email: 'priya@demo.com', role: 'Sales', tenantId: 'tenant-1' },
  { id: '4', name: 'Suresh Kumar', email: 'suresh@demo.com', role: 'Production', tenantId: 'tenant-1' },
  { id: '5', name: 'Ramesh Singh', email: 'ramesh@demo.com', role: 'Production', tenantId: 'tenant-1' },
];

// Dummy Clients (Parties)
export const dummyClients: Client[] = [
  { id: 'c1', name: 'ABC Industries', code: 'ABC001', phone: '9876543210', email: 'abc@example.com' },
  { id: 'c2', name: 'XYZ Traders', code: 'XYZ001', phone: '9876543211', email: 'xyz@example.com' },
  { id: 'c3', name: 'PQR Enterprises', code: 'PQR001', phone: '9876543212', email: 'pqr@example.com' },
  { id: 'c4', name: 'LMN Corporation', code: 'LMN001', phone: '9876543213', email: 'lmn@example.com' },
  { id: 'c5', name: 'RST Solutions', code: 'RST001', phone: '9876543214', email: 'rst@example.com' },
  { id: 'c6', name: 'DEF Manufacturing', code: 'DEF001', phone: '9876543215', email: 'def@example.com' },
  { id: 'c7', name: 'GHI Exports', code: 'GHI001', phone: '9876543216', email: 'ghi@example.com' },
  { id: 'c8', name: 'JKL Imports', code: 'JKL001', phone: '9876543217', email: 'jkl@example.com' },
];

// Dummy Products (Items)
export const dummyProducts: Product[] = [
  { id: 'p1', name: 'Corrugated Box - Small', code: 'CB-S', description: 'Small corrugated box', isOther: false },
  { id: 'p2', name: 'Corrugated Box - Medium', code: 'CB-M', description: 'Medium corrugated box', isOther: false },
  { id: 'p3', name: 'Corrugated Box - Large', code: 'CB-L', description: 'Large corrugated box', isOther: false },
  { id: 'p4', name: 'Packaging Tape - Brown', code: 'PT-B', description: 'Brown packaging tape', isOther: false },
  { id: 'p5', name: 'Packaging Tape - Clear', code: 'PT-C', description: 'Clear packaging tape', isOther: false },
  { id: 'p6', name: 'Bubble Wrap Roll', code: 'BW-R', description: 'Bubble wrap roll', isOther: false },
  { id: 'p7', name: 'Foam Sheets', code: 'FS-01', description: 'Protective foam sheets', isOther: false },
  { id: 'p8', name: 'Others', code: 'OTHER', description: 'Custom/other items', isOther: true },
];

// Dummy Orders with new fields matching Excel columns
export const dummyOrders: Order[] = [
  {
    id: 'o1',
    orderNumber: 'ORD-2024-001',
    orderDate: '2024-01-08T10:30:00Z',
    status: 'Pending',
    notes: 'Urgent delivery required',
    isArchived: false,
    clientId: 'c1',
    clientName: 'ABC Industries',
    clientCode: 'ABC001',
    salesPersonId: '2',
    salesPersonName: 'Rahul Sharma',
    itemCount: 3,
    totalQuantity: 250,
    createdAt: '2024-01-08T10:30:00Z',
    items: [
      { id: 'oi1', productId: 'p1', itemName: 'Corrugated Box - Small', productCode: 'CB-S', size: '12x10x8', quantity: 100, rate: 25, rmStatus: true, p1Rewinding: false, p2Cutting: false, packing: false, dispatch: false, processStatus: 'Pending', isReady: false, remark: '' },
      { id: 'oi2', productId: 'p2', itemName: 'Corrugated Box - Medium', productCode: 'CB-M', size: '18x14x12', quantity: 100, rate: 35, rmStatus: false, p1Rewinding: false, p2Cutting: false, packing: false, dispatch: false, processStatus: 'Pending', isReady: false, remark: '' },
      { id: 'oi3', productId: 'p4', itemName: 'Packaging Tape - Brown', productCode: 'PT-B', size: '2 inch', quantity: 50, rate: 120, rmStatus: true, p1Rewinding: false, p2Cutting: false, packing: false, dispatch: false, processStatus: 'Pending', isReady: false, remark: '' },
    ]
  },
  {
    id: 'o2',
    orderNumber: 'ORD-2024-002',
    orderDate: '2024-01-07T09:15:00Z',
    status: 'InProgress',
    notes: '',
    isArchived: false,
    clientId: 'c2',
    clientName: 'XYZ Traders',
    clientCode: 'XYZ001',
    salesPersonId: '3',
    salesPersonName: 'Priya Patel',
    itemCount: 2,
    totalQuantity: 175,
    createdAt: '2024-01-07T09:15:00Z',
    items: [
      { id: 'oi4', productId: 'p3', itemName: 'Corrugated Box - Large', productCode: 'CB-L', size: '24x18x16', quantity: 75, rate: 50, rmStatus: true, p1Rewinding: true, p2Cutting: true, packing: false, dispatch: false, needDate: '2024-01-10', processStatus: 'Cutting', productionDate: '2024-01-09', isReady: false, remark: 'Priority order' },
      { id: 'oi5', productId: 'p6', itemName: 'Bubble Wrap Roll', productCode: 'BW-R', size: '1m x 100m', quantity: 100, rate: 200, rmStatus: true, p1Rewinding: true, p2Cutting: true, packing: true, dispatch: false, needDate: '2024-01-10', processStatus: 'Packing', productionDate: '2024-01-09', isReady: false, remark: '' },
    ]
  },
  {
    id: 'o3',
    orderNumber: 'ORD-2024-003',
    orderDate: '2024-01-06T14:45:00Z',
    status: 'Ready',
    notes: 'Call before delivery',
    isArchived: false,
    clientId: 'c3',
    clientName: 'PQR Enterprises',
    clientCode: 'PQR001',
    salesPersonId: '2',
    salesPersonName: 'Rahul Sharma',
    itemCount: 2,
    totalQuantity: 300,
    createdAt: '2024-01-06T14:45:00Z',
    items: [
      { id: 'oi6', productId: 'p1', itemName: 'Corrugated Box - Small', productCode: 'CB-S', size: '10x8x6', quantity: 200, rate: 22, rmStatus: true, p1Rewinding: true, p2Cutting: true, packing: true, dispatch: false, needDate: '2024-01-09', processStatus: 'Ready', productionDate: '2024-01-08', isReady: true, remark: '' },
      { id: 'oi7', productId: 'p5', itemName: 'Packaging Tape - Clear', productCode: 'PT-C', size: '2 inch', quantity: 100, rate: 130, rmStatus: true, p1Rewinding: true, p2Cutting: true, packing: true, dispatch: false, needDate: '2024-01-09', processStatus: 'Ready', productionDate: '2024-01-08', isReady: true, remark: 'Handle with care' },
    ]
  },
  {
    id: 'o4',
    orderNumber: 'ORD-2024-004',
    orderDate: '2024-01-05T11:20:00Z',
    status: 'Dispatched',
    notes: '',
    isArchived: false,
    clientId: 'c4',
    clientName: 'LMN Corporation',
    clientCode: 'LMN001',
    salesPersonId: '3',
    salesPersonName: 'Priya Patel',
    itemCount: 1,
    totalQuantity: 500,
    createdAt: '2024-01-05T11:20:00Z',
    items: [
      { id: 'oi8', productId: 'p8', itemName: 'Others', customItemName: 'Special Brown Tape 3 inch', quantity: 500, rate: 150, rmStatus: true, p1Rewinding: true, p2Cutting: true, packing: true, dispatch: true, needDate: '2024-01-07', processStatus: 'Dispatched', productionDate: '2024-01-07', isReady: true, remark: 'Delivered' },
    ]
  },
  {
    id: 'o5',
    orderNumber: 'ORD-2024-005',
    orderDate: '2024-01-08T16:00:00Z',
    status: 'Pending',
    notes: 'New client - handle with care',
    isArchived: false,
    clientId: 'c5',
    clientName: 'RST Solutions',
    clientCode: 'RST001',
    salesPersonId: '2',
    salesPersonName: 'Rahul Sharma',
    itemCount: 4,
    totalQuantity: 400,
    createdAt: '2024-01-08T16:00:00Z',
    items: [
      { id: 'oi9', productId: 'p1', itemName: 'Corrugated Box - Small', productCode: 'CB-S', size: '12x10x8', quantity: 100, rate: 25, rmStatus: false, p1Rewinding: false, p2Cutting: false, packing: false, dispatch: false, processStatus: 'Pending', isReady: false, remark: '' },
      { id: 'oi10', productId: 'p2', itemName: 'Corrugated Box - Medium', productCode: 'CB-M', size: '18x14x12', quantity: 100, rate: 35, rmStatus: false, p1Rewinding: false, p2Cutting: false, packing: false, dispatch: false, processStatus: 'Pending', isReady: false, remark: '' },
      { id: 'oi11', productId: 'p3', itemName: 'Corrugated Box - Large', productCode: 'CB-L', size: '24x18x16', quantity: 100, rate: 50, rmStatus: false, p1Rewinding: false, p2Cutting: false, packing: false, dispatch: false, processStatus: 'Pending', isReady: false, remark: '' },
      { id: 'oi12', productId: 'p7', itemName: 'Foam Sheets', productCode: 'FS-01', size: '1m x 2m', quantity: 100, rate: 80, rmStatus: false, p1Rewinding: false, p2Cutting: false, packing: false, dispatch: false, processStatus: 'Pending', isReady: false, remark: 'First order' },
    ]
  },
];

// Dashboard KPIs
export const dummyKPIs: DashboardKPIs = {
  totalOrders: 48,
  pendingOrders: 12,
  inProgressOrders: 18,
  readyOrders: 8,
  dispatchedOrders: 10,
  todayOrders: 5,
  weekOrders: 25,
  monthOrders: 48,
};

// Get pending items for production view
export const getPendingItems = (): PendingOrderItem[] => {
  const items: PendingOrderItem[] = [];

  dummyOrders
    .filter(order => order.status === 'Pending' || order.status === 'InProgress')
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
          });
        }
      });
    });

  return items;
};
