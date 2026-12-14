import { create } from 'zustand';
import { User, Order, Client, Product, DashboardKPIs } from '@/types';
import { dummyUsers, dummyOrders, dummyClients, dummyProducts, dummyKPIs } from '@/data/dummyData';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;
}

// Simple store without persist to avoid hydration issues - will add persist later when connected to backend
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  login: (email: string, password: string) => {
    // Demo login - accepts any password for demo users
    const user = dummyUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (user && password.length > 0) {
      set({ user, isAuthenticated: true });
      return true;
    }
    return false;
  },
  logout: () => {
    set({ user: null, isAuthenticated: false });
  },
}));

interface OrderState {
  orders: Order[];
  getOrders: (userId?: string, role?: string) => Order[];
  getOrderById: (id: string) => Order | undefined;
  addOrder: (order: Omit<Order, 'id' | 'orderNumber' | 'createdAt'>) => Order;
  updateOrderStatus: (id: string, status: Order['status']) => void;
  archiveOrder: (id: string) => void;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  orders: dummyOrders,
  getOrders: (userId?: string, role?: string) => {
    const orders = get().orders.filter(o => !o.isArchived);
    if (role === 'Sales' && userId) {
      return orders.filter(o => o.salesPersonId === userId);
    }
    return orders;
  },
  getOrderById: (id: string) => {
    return get().orders.find(o => o.id === id);
  },
  addOrder: (orderData) => {
    const newOrder: Order = {
      ...orderData,
      id: `o${Date.now()}`,
      orderNumber: `ORD-2024-${String(get().orders.length + 1).padStart(3, '0')}`,
      createdAt: new Date().toISOString(),
    };
    set(state => ({ orders: [newOrder, ...state.orders] }));
    return newOrder;
  },
  updateOrderStatus: (id: string, status: Order['status']) => {
    set(state => ({
      orders: state.orders.map(o =>
        o.id === id ? { ...o, status } : o
      )
    }));
  },
  archiveOrder: (id: string) => {
    set(state => ({
      orders: state.orders.map(o =>
        o.id === id ? { ...o, isArchived: true } : o
      )
    }));
  },
}));

type ProcessStage = 'pending' | 'rm' | 'p1' | 'p2' | 'packing' | 'dispatch';

interface ProductionState {
  toggleProcess: (orderId: string, itemId: string, process: 'rmStatus' | 'p1Rewinding' | 'p2Cutting' | 'packing' | 'dispatch') => void;
  updateNeedDate: (orderId: string, itemId: string, date: string) => void;
  updateRemark: (orderId: string, itemId: string, remark: string) => void;
  updateItemStage: (orderId: string, itemId: string, stage: ProcessStage) => void;
}

export const useProductionStore = create<ProductionState>(() => ({
  toggleProcess: (orderId: string, itemId: string, process) => {
    useOrderStore.setState(state => ({
      orders: state.orders.map(order => {
        if (order.id === orderId) {
          const updatedItems = order.items?.map(item => {
            if (item.id === itemId) {
              const newValue = !item[process];
              const updatedItem = { ...item, [process]: newValue };

              // Update processStatus based on which processes are complete
              if (updatedItem.dispatch) {
                updatedItem.processStatus = 'Dispatched';
                updatedItem.isReady = true;
              } else if (updatedItem.packing) {
                updatedItem.processStatus = 'Ready';
                updatedItem.isReady = true;
              } else if (updatedItem.p2Cutting) {
                updatedItem.processStatus = 'Cutting';
                updatedItem.isReady = false;
              } else if (updatedItem.p1Rewinding) {
                updatedItem.processStatus = 'Rewinding';
                updatedItem.isReady = false;
              } else {
                updatedItem.processStatus = 'Pending';
                updatedItem.isReady = false;
              }

              return updatedItem;
            }
            return item;
          });

          return {
            ...order,
            items: updatedItems,
            status: calculateOrderStatus(updatedItems || [])
          };
        }
        return order;
      })
    }));
  },
  updateNeedDate: (orderId: string, itemId: string, date: string) => {
    useOrderStore.setState(state => ({
      orders: state.orders.map(order => {
        if (order.id === orderId) {
          return {
            ...order,
            items: order.items?.map(item =>
              item.id === itemId ? { ...item, needDate: date } : item
            )
          };
        }
        return order;
      })
    }));
  },
  updateRemark: (orderId: string, itemId: string, remark: string) => {
    useOrderStore.setState(state => ({
      orders: state.orders.map(order => {
        if (order.id === orderId) {
          return {
            ...order,
            items: order.items?.map(item =>
              item.id === itemId ? { ...item, remark } : item
            )
          };
        }
        return order;
      })
    }));
  },
  updateItemStage: (orderId: string, itemId: string, stage: ProcessStage) => {
    useOrderStore.setState(state => ({
      orders: state.orders.map(order => {
        if (order.id === orderId) {
          const updatedItems = order.items?.map(item => {
            if (item.id === itemId) {
              // Determine processStatus based on stage
              const processStatus: 'Pending' | 'Rewinding' | 'Cutting' | 'Packing' | 'Ready' | 'Dispatched' =
                stage === 'dispatch' ? 'Dispatched' :
                stage === 'packing' ? 'Ready' :
                stage === 'p2' ? 'Cutting' :
                stage === 'p1' ? 'Rewinding' : 'Pending';

              // Set all process flags based on selected stage
              const updatedItem = {
                ...item,
                rmStatus: stage !== 'pending',
                p1Rewinding: stage === 'p1' || stage === 'p2' || stage === 'packing' || stage === 'dispatch',
                p2Cutting: stage === 'p2' || stage === 'packing' || stage === 'dispatch',
                packing: stage === 'packing' || stage === 'dispatch',
                dispatch: stage === 'dispatch',
                processStatus,
                isReady: stage === 'packing' || stage === 'dispatch',
              };
              return updatedItem;
            }
            return item;
          });

          return {
            ...order,
            items: updatedItems,
            status: calculateOrderStatus(updatedItems || [])
          };
        }
        return order;
      })
    }));
  },
}));

function calculateOrderStatus(items: { processStatus: string }[]): Order['status'] {
  if (items.length === 0) return 'Pending';

  const allDispatched = items.every(i => i.processStatus === 'Dispatched');
  if (allDispatched) return 'Dispatched';

  const allReady = items.every(i => i.processStatus === 'Ready' || i.processStatus === 'Dispatched');
  if (allReady) return 'Ready';

  const allPending = items.every(i => i.processStatus === 'Pending');
  if (allPending) return 'Pending';

  return 'InProgress';
}

interface MasterDataState {
  clients: Client[];
  products: Product[];
  searchClients: (query: string) => Client[];
  searchProducts: (query: string) => Product[];
  addClient: (client: Omit<Client, 'id'>) => Client;
  updateClient: (id: string, client: Partial<Client>) => void;
  deleteClient: (id: string) => void;
  addProduct: (product: Omit<Product, 'id'>) => Product;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
}

export const useMasterDataStore = create<MasterDataState>((set, get) => ({
  clients: dummyClients,
  products: dummyProducts,
  searchClients: (query: string) => {
    if (!query) return get().clients;
    const lowerQuery = query.toLowerCase();
    return get().clients.filter(
      c => c.name.toLowerCase().includes(lowerQuery) ||
           c.code?.toLowerCase().includes(lowerQuery)
    );
  },
  searchProducts: (query: string) => {
    if (!query) return get().products;
    const lowerQuery = query.toLowerCase();
    return get().products.filter(
      p => p.name.toLowerCase().includes(lowerQuery) ||
           p.code?.toLowerCase().includes(lowerQuery)
    );
  },
  addClient: (clientData) => {
    const newClient: Client = {
      ...clientData,
      id: `c${Date.now()}`,
    };
    set(state => ({ clients: [...state.clients, newClient] }));
    return newClient;
  },
  updateClient: (id, clientData) => {
    set(state => ({
      clients: state.clients.map(c =>
        c.id === id ? { ...c, ...clientData } : c
      )
    }));
  },
  deleteClient: (id) => {
    set(state => ({
      clients: state.clients.filter(c => c.id !== id)
    }));
  },
  addProduct: (productData) => {
    const newProduct: Product = {
      ...productData,
      id: `p${Date.now()}`,
    };
    set(state => ({ products: [...state.products, newProduct] }));
    return newProduct;
  },
  updateProduct: (id, productData) => {
    set(state => ({
      products: state.products.map(p =>
        p.id === id ? { ...p, ...productData } : p
      )
    }));
  },
  deleteProduct: (id) => {
    set(state => ({
      products: state.products.filter(p => p.id !== id)
    }));
  },
}));

interface DashboardState {
  kpis: DashboardKPIs;
  getKPIs: () => DashboardKPIs;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  kpis: dummyKPIs,
  getKPIs: () => {
    const orders = useOrderStore.getState().orders.filter(o => !o.isArchived);
    const today = new Date().toDateString();
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    return {
      totalOrders: orders.length,
      pendingOrders: orders.filter(o => o.status === 'Pending').length,
      inProgressOrders: orders.filter(o => o.status === 'InProgress').length,
      readyOrders: orders.filter(o => o.status === 'Ready').length,
      dispatchedOrders: orders.filter(o => o.status === 'Dispatched').length,
      todayOrders: orders.filter(o => new Date(o.orderDate).toDateString() === today).length,
      weekOrders: orders.filter(o => new Date(o.orderDate) >= weekAgo).length,
      monthOrders: orders.filter(o => new Date(o.orderDate) >= monthAgo).length,
    };
  },
}));
