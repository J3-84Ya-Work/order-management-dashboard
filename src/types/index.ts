export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Sales' | 'Production';
  tenantId: string;
}

export interface Client {
  id: string;
  name: string;
  code?: string;
  phone?: string;
  email?: string;
}

export interface Product {
  id: string;
  name: string;
  code?: string;
  description?: string;
  isOther: boolean;
}

export interface OrderItem {
  id: string;
  productId?: string;
  itemName: string;
  productCode?: string;
  customItemName?: string;
  size?: string;
  quantity: number;
  rate?: number;
  remark?: string;
  // Process statuses
  rmStatus: boolean;          // RM Status - Raw Material
  p1Rewinding: boolean;       // P1 - Rewinding
  p2Cutting: boolean;         // P2 - Cutting
  packing: boolean;           // Packing
  dispatch: boolean;          // Dispatch
  needDate?: string;          // Need date
  // Legacy fields for compatibility
  processStatus: 'Pending' | 'Rewinding' | 'Cutting' | 'Packing' | 'Ready' | 'Dispatched';
  productionDate?: string;
  isReady: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  orderDate: string;
  status: 'Pending' | 'InProgress' | 'Ready' | 'Dispatched';
  notes?: string;
  isArchived: boolean;
  clientId: string;
  clientName: string;
  clientCode?: string;
  salesPersonId: string;
  salesPersonName: string;
  itemCount: number;
  totalQuantity: number;
  createdAt: string;
  items?: OrderItem[];
}

export interface DashboardKPIs {
  totalOrders: number;
  pendingOrders: number;
  inProgressOrders: number;
  readyOrders: number;
  dispatchedOrders: number;
  todayOrders: number;
  weekOrders: number;
  monthOrders: number;
}

export interface PendingOrderItem extends OrderItem {
  orderId: string;
  orderNumber: string;
  orderDate: string;
  clientName: string;
  salesPersonName: string;
}
