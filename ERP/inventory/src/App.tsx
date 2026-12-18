import {
  BarChart3,
  Box,
  ClipboardList,
  FileCheck2,
  LayoutDashboard,
  PackageCheck,
  RefreshCw,
  Repeat,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { inventoryApi } from './api/inventoryApi';
import { AssetsTab } from './pages/AssetsTab';
import { DashboardTab } from './pages/DashboardTab';
import { DocumentsTab } from './pages/DocumentsTab';
import { ItemsTab } from './pages/ItemsTab';
import { MyItemsTab } from './pages/MyItemsTab';
import { ReportsTab } from './pages/ReportsTab';
import { RequestsTab } from './pages/RequestsTab';
import type {
  DashboardData,
  InvAssignedItem,
  InvBorrowedItem,
  InvEmployee,
  InvItem,
  InvItemRequest,
  ReportsData,
} from './types/inventory';

type TabKey =
  | 'dashboard'
  | 'items'
  | 'assets'
  | 'requests'
  | 'my-items'
  | 'documents'
  | 'reports';

export default function App() {
  const [tab, setTab] = useState<TabKey>('dashboard');
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [items, setItems] = useState<InvItem[]>([]);
  const [employees, setEmployees] = useState<InvEmployee[]>([]);
  const [requests, setRequests] = useState<InvItemRequest[]>([]);
  const [assigned, setAssigned] = useState<InvAssignedItem[]>([]);
  const [borrowed, setBorrowed] = useState<InvBorrowedItem[]>([]);
  const [reports, setReports] = useState<ReportsData | null>(null);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }, []);

  const fetchAll = useCallback(async () => {
    const [dashRes, itemsRes, empRes, reqRes, assetsRes, repRes] =
      await Promise.all([
        inventoryApi.getDashboard(),
        inventoryApi.listItems(),
        inventoryApi.listEmployees(),
        inventoryApi.listRequests(),
        inventoryApi.getAssets(),
        inventoryApi.getReports(),
      ]);
    return { dashRes, itemsRes, empRes, reqRes, assetsRes, repRes };
  }, []);

  const loadAll = useCallback(async () => {
    try {
      const res = await fetchAll();
      setError(null);
      setDashboard(res.dashRes);
      setItems(res.itemsRes);
      setEmployees(res.empRes);
      setRequests(res.reqRes);
      setAssigned(res.assetsRes.assigned);
      setBorrowed(res.assetsRes.borrowed);
      setReports(res.repRes);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? `${err.message} — verify WAH-RBAC/backend is running on port 4001.`
          : 'Failed to load inventory data.',
      );
    }
  }, [fetchAll]);

  useEffect(() => {
    let active = true;
    fetchAll()
      .then((res) => {
        if (!active) return;
        setError(null);
        setDashboard(res.dashRes);
        setItems(res.itemsRes);
        setEmployees(res.empRes);
        setRequests(res.reqRes);
        setAssigned(res.assetsRes.assigned);
        setBorrowed(res.assetsRes.borrowed);
        setReports(res.repRes);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? `${err.message} — verify WAH-RBAC/backend is running on port 4001.`
            : 'Failed to load inventory data.',
        );
      });
    return () => {
      active = false;
    };
  }, [fetchAll]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <h1>WAH Inventory</h1>
          <span>Vite 7 + NestJS (Dev Auth)</span>
        </div>

        <div className="nav-section-label">Overview</div>
        <button
          className={`nav-btn ${tab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setTab('dashboard')}
        >
          <LayoutDashboard size={16} /> Dashboard
        </button>
        <button
          className={`nav-btn ${tab === 'items' ? 'active' : ''}`}
          onClick={() => setTab('items')}
        >
          <Box size={16} /> Items Catalog
        </button>

        <div className="nav-section-label">Operations</div>
        <button
          className={`nav-btn ${tab === 'assets' ? 'active' : ''}`}
          onClick={() => setTab('assets')}
        >
          <Repeat size={16} /> Asset Management
        </button>
        <button
          className={`nav-btn ${tab === 'requests' ? 'active' : ''}`}
          onClick={() => setTab('requests')}
        >
          <ClipboardList size={16} /> Requests
        </button>
        <button
          className={`nav-btn ${tab === 'my-items' ? 'active' : ''}`}
          onClick={() => setTab('my-items')}
        >
          <PackageCheck size={16} /> My Items
        </button>

        <div className="nav-section-label">Compliance &amp; Analytics</div>
        <button
          className={`nav-btn ${tab === 'documents' ? 'active' : ''}`}
          onClick={() => setTab('documents')}
        >
          <FileCheck2 size={16} /> Documents
        </button>
        <button
          className={`nav-btn ${tab === 'reports' ? 'active' : ''}`}
          onClick={() => setTab('reports')}
        >
          <BarChart3 size={16} /> Stock Reports
        </button>
      </aside>

      <main className="main-content">
        <div className="page-header no-print">
          <div>
            <h2>
              {tab === 'dashboard' && 'Inventory Dashboard'}
              {tab === 'items' && 'Items Catalog'}
              {tab === 'assets' && 'Asset Management'}
              {tab === 'requests' && 'Item Requests'}
              {tab === 'my-items' && 'My Assigned & Borrowed Items'}
              {tab === 'documents' && 'Disposal / Donation / Return'}
              {tab === 'reports' && 'Stock Reports'}
            </h2>
            <p className="page-subtitle">
              Centralized WAH Inventory (MySQL erp_core • DevAuthGuard)
            </p>
          </div>
          <button className="btn" onClick={() => void loadAll()}>
            <RefreshCw size={15} /> Refresh
          </button>
        </div>

        {error && <div className="banner-error">{error}</div>}

        {tab === 'dashboard' && (
          <DashboardTab
            data={dashboard}
            onRefresh={loadAll}
            onNotify={notify}
            onError={setError}
          />
        )}
        {tab === 'items' && (
          <ItemsTab
            items={items}
            onRefresh={loadAll}
            onNotify={notify}
            onError={setError}
          />
        )}
        {tab === 'assets' && (
          <AssetsTab
            items={items}
            employees={employees}
            assigned={assigned}
            borrowed={borrowed}
            onRefresh={loadAll}
            onNotify={notify}
            onError={setError}
          />
        )}
        {tab === 'requests' && (
          <RequestsTab
            items={items}
            requests={requests}
            onRefresh={loadAll}
            onNotify={notify}
            onError={setError}
          />
        )}
        {tab === 'my-items' && (
          <MyItemsTab
            assigned={assigned}
            borrowed={borrowed}
            requests={requests}
            onRefresh={loadAll}
            onNotify={notify}
            onError={setError}
          />
        )}
        {tab === 'documents' && (
          <DocumentsTab
            items={items}
            onRefresh={loadAll}
            onNotify={notify}
            onError={setError}
          />
        )}
        {tab === 'reports' && (
          <ReportsTab
            reports={reports}
            onYearChange={setReports}
            onError={setError}
          />
        )}
      </main>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
