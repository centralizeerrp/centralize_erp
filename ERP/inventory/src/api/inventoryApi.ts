import axios from 'axios';
import type {
  DashboardData,
  InvAssignedItem,
  InvBorrowedItem,
  InvEmployee,
  InvItem,
  InvItemRequest,
  InvItemStatus,
  ReportsData,
} from '../types/inventory';

const TOKEN_KEY = 'wah_inv_access_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authStorage = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clearToken: () => localStorage.removeItem(TOKEN_KEY),
};

export const inventoryApi = {
  login: async (identifier: string, password: string) => {
    const res = await api.post<{
      accessToken: string;
      user: { id: string; fullName?: string; email: string };
    }>('/auth/login', { identifier, password });
    authStorage.setToken(res.data.accessToken);
    return res.data;
  },
  getDashboard: async () =>
    (await api.get<DashboardData>('/inventory/dashboard')).data,

  listEmployees: async () =>
    (await api.get<InvEmployee[]>('/inventory/employees')).data,

  listItems: async (params?: {
    search?: string;
    category?: string;
    status?: InvItemStatus | '';
    consumable?: number | '';
  }) => {
    const clean = Object.fromEntries(
      Object.entries(params ?? {}).filter(([, v]) => v !== '' && v !== undefined),
    );
    return (await api.get<InvItem[]>('/inventory/items', { params: clean })).data;
  },

  createItem: async (payload: {
    name: string;
    brand?: string;
    description?: string;
    quantity: number;
    unit: string;
    category: string;
    consumable: number;
    status?: InvItemStatus;
  }) => (await api.post<InvItem>('/inventory/items', payload)).data,

  updateItem: async (id: number, payload: Partial<InvItem>) =>
    (await api.put<InvItem>(`/inventory/items/${id}`, payload)).data,

  deleteItem: async (id: number) =>
    (await api.delete(`/inventory/items/${id}`)).data,

  restockItem: async (id: number, quantity: number) =>
    (await api.post<InvItem>(`/inventory/items/${id}/restock`, { quantity })).data,

  bulkUpdateStatus: async (itemIds: number[], status: InvItemStatus) =>
    (await api.post('/inventory/items/bulk-status', { itemIds, status })).data,

  listRequests: async (mine = false) =>
    (
      await api.get<InvItemRequest[]>('/inventory/requests', {
        params: mine ? { mine: 'true' } : undefined,
      })
    ).data,

  createRequests: async (
    items: {
      itemId: number;
      quantity: number;
      reason?: string;
      forBorrowing?: boolean;
    }[],
  ) => (await api.post<InvItemRequest[]>('/inventory/requests', { items })).data,

  updateRequestStatus: async (id: number, status: 'APPROVED' | 'REJECTED') =>
    (await api.put(`/inventory/requests/${id}/${status}`)).data,

  cancelRequest: async (id: number) =>
    (await api.delete(`/inventory/requests/${id}`)).data,

  getAssets: async (mine = false) =>
    (
      await api.get<{ assigned: InvAssignedItem[]; borrowed: InvBorrowedItem[] }>(
        '/inventory/assets',
        { params: mine ? { mine: 'true' } : undefined },
      )
    ).data,

  assignItem: async (payload: {
    itemId: number;
    userId: number;
    quantity: number;
  }) => (await api.post('/inventory/assets/assign', payload)).data,

  returnAssigned: async (id: number) =>
    (await api.patch(`/inventory/assets/assign/${id}/return`)).data,

  transferAssigned: async (id: number, toUserId: number) =>
    (await api.patch(`/inventory/assets/assign/${id}/transfer`, { toUserId }))
      .data,

  borrowItem: async (payload: {
    itemId: number;
    userId: number;
    quantity: number;
  }) => (await api.post('/inventory/assets/borrow', payload)).data,

  returnBorrowed: async (id: number, returnItems?: number) =>
    (await api.patch(`/inventory/assets/borrow/${id}/return`, { returnItems }))
      .data,

  disposeAssigned: async (id: number) =>
    (await api.delete(`/inventory/assets/assign/${id}/dispose`)).data,

  disposeBorrowed: async (id: number) =>
    (await api.delete(`/inventory/assets/borrow/${id}/dispose`)).data,

  createScannerSession: async (context: 'ASSIGN' | 'BORROW') =>
    (
      await api.post<{ token: string; context: string; expiresAt: string }>(
        '/inventory/scanner-sessions',
        { context },
      )
    ).data,

  scanTokenAction: async (
    token: string,
    payload: { itemCode: string; userId: number; quantity: number },
  ) => (await api.post(`/inventory/scanner/${token}/scan`, payload)).data,

  getReports: async (year?: number) =>
    (
      await api.get<ReportsData>('/inventory/reports', {
        params: year ? { year } : undefined,
      })
    ).data,
};
