import { useState } from 'react';
import { inventoryApi } from '../api/inventoryApi';
import type { DashboardData, InvItem } from '../types/inventory';

interface Props {
  data: DashboardData | null;
  onRefresh: () => void;
  onNotify: (msg: string) => void;
  onError: (msg: string) => void;
}

export function DashboardTab({ data, onRefresh, onNotify, onError }: Props) {
  const [restockTarget, setRestockTarget] = useState<InvItem | null>(null);
  const [restockQty, setRestockQty] = useState(10);

  async function handleRestock(e: React.FormEvent) {
    e.preventDefault();
    if (!restockTarget) return;
    try {
      await inventoryApi.restockItem(restockTarget.id, restockQty);
      onNotify(`Restocked ${restockTarget.itemCode} (+${restockQty}).`);
      setRestockTarget(null);
      onRefresh();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Failed to restock item');
    }
  }

  if (!data) return <div className="card">Loading dashboard...</div>;

  return (
    <div>
      <div className="kpi-grid">
        <div className="card kpi-card">
          <div className="kpi-label">Total Items</div>
          <div className="kpi-value">{data.kpis.totalItems}</div>
        </div>
        <div className="card kpi-card success">
          <div className="kpi-label">Total Units</div>
          <div className="kpi-value">{data.kpis.totalQuantity}</div>
        </div>
        <div className="card kpi-card warn">
          <div className="kpi-label">Low Stock (&le; 5)</div>
          <div className="kpi-value">{data.kpis.lowStockCount}</div>
        </div>
        <div className="card kpi-card danger">
          <div className="kpi-label">Out of Stock</div>
          <div className="kpi-value">{data.kpis.outOfStockCount}</div>
        </div>
        <div className="card kpi-card warn">
          <div className="kpi-label">Pending Requests</div>
          <div className="kpi-value">{data.kpis.pendingRequests}</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <h3 style={{ marginTop: 0 }}>Low Stock Consumables (&le; 5)</h3>
        {data.lowStockItems.length === 0 ? (
          <p style={{ color: 'var(--muted)', margin: 0 }}>All consumables are sufficiently stocked.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Category</th>
                <th>Qty</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.lowStockItems.map((item) => (
                <tr key={item.id}>
                  <td><strong>{item.itemCode}</strong></td>
                  <td>{item.name}</td>
                  <td>{item.category}</td>
                  <td>
                    <span className="badge badge-amber">
                      {item.quantity} {item.unit}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => {
                        setRestockTarget(item);
                        setRestockQty(10);
                      }}
                    >
                      Restock
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Category Breakdown</h3>
        <table>
          <thead>
            <tr>
              <th>Category</th>
              <th>Item Types</th>
              <th>Total Quantity</th>
            </tr>
          </thead>
          <tbody>
            {data.categories.map((c) => (
              <tr key={c.category}>
                <td>{c.category}</td>
                <td>{c.count}</td>
                <td>{c.quantity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {restockTarget && (
        <div className="modal-backdrop">
          <form className="modal-card" onSubmit={handleRestock}>
            <h3 style={{ margin: 0 }}>Restock {restockTarget.name}</h3>
            <label>
              Add Quantity ({restockTarget.unit})
              <input
                type="number"
                min={1}
                value={restockQty}
                onChange={(e) => setRestockQty(Number(e.target.value))}
                style={{ width: '100%', marginTop: '0.25rem' }}
                required
              />
            </label>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button type="button" className="btn" onClick={() => setRestockTarget(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Confirm Restock
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
