import axios from 'axios';
import {
  BarChart3,
  Box,
  ClipboardList,
  FileCheck2,
  LayoutDashboard,
  LogOut,
  PackageCheck,
  RefreshCw,
  Repeat,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { authStorage, inventoryApi } from './api/inventoryApi';
import wahLogo from './assets/wah-logo.png';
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

const VALID_TABS: TabKey[] = [
  'dashboard',
  'items',
  'assets',
  'requests',
  'my-items',
  'documents',
  'reports',
];

function getInitialTab(): TabKey {
  const hash = window.location.hash.replace(/^#/, '') as TabKey;
  return VALID_TABS.includes(hash) ? hash : 'dashboard';
}

export default function App() {
  const [token, setToken] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const urlToken = params.get('token');
    if (urlToken) {
      authStorage.setToken(urlToken);
      window.history.replaceState({}, '', window.location.pathname);
      return urlToken;
    }
    return authStorage.getToken();
  });
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabKey>(getInitialTab);

  const selectTab = useCallback((next: TabKey) => {
    setTab(next);
    window.history.replaceState(null, '', `#${next}`);
  }, []);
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
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        authStorage.clearToken();
        setToken(null);
        return;
      }
      setError(
        err instanceof Error
          ? `${err.message} — verify WAH-RBAC/backend is running on port 4001.`
          : 'Failed to load inventory data.',
      );
    }
  }, [fetchAll]);

  useEffect(() => {
    if (!token) return;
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
        if (axios.isAxiosError(err) && err.response?.status === 401) {
          authStorage.clearToken();
          setToken(null);
          return;
        }
        setError(
          err instanceof Error
            ? `${err.message} — verify WAH-RBAC/backend is running on port 4001.`
            : 'Failed to load inventory data.',
        );
      });
    return () => {
      active = false;
    };
  }, [fetchAll, token]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    try {
      const res = await inventoryApi.login(identifier, password);
      setToken(res.accessToken);
      setPassword('');
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setLoginError(
          (err.response?.data as { message?: string } | undefined)?.message ??
            'Invalid credentials',
        );
      } else {
        setLoginError('Sign in failed');
      }
    }
  }

  function handleLogout() {
    authStorage.clearToken();
    setToken(null);
    const rbacUrl =
      (import.meta.env.VITE_RBAC_URL as string | undefined) ||
      'http://localhost:5176';
    window.location.assign(`${rbacUrl}/login?logout=1`);
  }

  if (!token) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.5rem',
        }}
      >
        <form className="modal-card" style={{ maxWidth: '400px' }} onSubmit={handleLogin}>
          <div>
            <h2 style={{ margin: 0 }}>WAH Inventory</h2>
            <p className="page-subtitle">Sign in with your WAH ERP account</p>
          </div>
          {loginError && <div className="banner-error" style={{ marginBottom: 0 }}>{loginError}</div>}
          <input
            placeholder="Email or Username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit" className="btn btn-primary">
            Sign In
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <img
            src={wahLogo}
            alt="WAH"
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: '#ffffff',
              padding: '3px',
              objectFit: 'contain',
            }}
          />
          <div>
            <h1>WAH Inventory</h1>
            <span>Management System</span>
          </div>
        </div>

        <div className="nav-section-label">Overview</div>
        <button
          className={`nav-btn ${tab === 'dashboard' ? 'active' : ''}`}
          onClick={() => selectTab('dashboard')}
        >
          <LayoutDashboard size={16} /> Dashboard
        </button>
        <button
          className={`nav-btn ${tab === 'items' ? 'active' : ''}`}
          onClick={() => selectTab('items')}
        >
          <Box size={16} /> Items Catalog
        </button>

        <div className="nav-section-label">Operations</div>
        <button
          className={`nav-btn ${tab === 'assets' ? 'active' : ''}`}
          onClick={() => selectTab('assets')}
        >
          <Repeat size={16} /> Asset Management
        </button>
        <button
          className={`nav-btn ${tab === 'requests' ? 'active' : ''}`}
          onClick={() => selectTab('requests')}
        >
          <ClipboardList size={16} /> Requests
        </button>
        <button
          className={`nav-btn ${tab === 'my-items' ? 'active' : ''}`}
          onClick={() => selectTab('my-items')}
        >
          <PackageCheck size={16} /> My Items
        </button>

        <div className="nav-section-label">Compliance &amp; Analytics</div>
        <button
          className={`nav-btn ${tab === 'documents' ? 'active' : ''}`}
          onClick={() => selectTab('documents')}
        >
          <FileCheck2 size={16} /> Documents
        </button>
        <button
          className={`nav-btn ${tab === 'reports' ? 'active' : ''}`}
          onClick={() => selectTab('reports')}
        >
          <BarChart3 size={16} /> Stock Reports
        </button>

        <div style={{ marginTop: 'auto', paddingTop: '1rem' }}>
          <button className="nav-btn" onClick={handleLogout}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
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
              Wireless Access for Health • Equipment &amp; Supplies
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
