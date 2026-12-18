export type InvItemStatus =
  | 'WORKING'
  | 'NOT_WORKING'
  | 'FOR_RETURN'
  | 'FOR_DONATION'
  | 'FOR_DISPOSAL'
  | 'IN_STOCK'
  | 'OUT_OF_STOCK'
  | 'RETURNED'
  | 'DONATED'
  | 'DISPOSED';

export type InvRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface InvItem {
  id: number;
  itemCode: string;
  name: string;
  brand: string | null;
  description: string | null;
  quantity: number;
  totalReturned: number;
  unit: string;
  category: string;
  consumable: number; // 0=Equipment, 1=Consumable, 2=Assignable Asset
  status: InvItemStatus;
  createdAt: string;
  updatedAt: string;
}

export interface InvEmployee {
  id: number;
  name: string;
  email: string;
  position: string;
}

export interface InvItemRequest {
  id: number;
  userId: number;
  itemId: number;
  quantity: number;
  reason: string | null;
  forBorrowing: boolean;
  status: InvRequestStatus;
  createdAt: string;
  item: InvItem;
}

export interface InvAssignedItem {
  id: number;
  userId: number;
  userName?: string;
  itemId: number;
  quantity: number;
  assignDate: string;
  returnDate: string | null;
  item: InvItem;
}

export interface InvBorrowedItem {
  id: number;
  userId: number;
  userName?: string;
  itemId: number;
  quantity: number;
  returnItems: number;
  borrowDate: string;
  returnDate: string | null;
  item: InvItem;
}

export interface DashboardData {
  kpis: {
    totalItems: number;
    totalQuantity: number;
    lowStockCount: number;
    outOfStockCount: number;
    pendingRequests: number;
  };
  lowStockItems: InvItem[];
  categories: { category: string; count: number; quantity: number }[];
}

export interface ReportsData {
  year: number;
  totalItems: number;
  mostRequested: {
    itemId: number;
    itemCode: string;
    name: string;
    category: string;
    totalRequested: number;
  }[];
}
