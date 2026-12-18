import { QrCode } from 'lucide-react';
import { useState } from 'react';
import { inventoryApi } from '../api/inventoryApi';
import type {
  InvAssignedItem,
  InvBorrowedItem,
  InvEmployee,
  InvItem,
} from '../types/inventory';

interface Props {
  items: InvItem[];
  employees: InvEmployee[];
  assigned: InvAssignedItem[];
  borrowed: InvBorrowedItem[];
  onRefresh: () => void;
  onError: (msg: string) => void;
}

export function AssetsTab({
  items,
  employees,
  assigned,
  borrowed,
  onRefresh,
  onError,
}: Props) {
  const [mode, setMode] = useState<'ASSIGN' | 'BORROW'>('ASSIGN');
  const [itemId, setItemId] = useState<number>(0);
  const [userId, setUserId] = useState<number>(1);
  const [quantity, setQuantity] = useState<number>(1);
  const [scannerSession, setScannerSession] = useState<{
    token: string;
    context: string;
    expiresAt: string;
  } | null>(null);

  const availableItems = items.filter((i) =>
    mode === 'ASSIGN' ? i.consumable === 2 && i.quantity > 0 : i.quantity > 0,
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!itemId) return;
    try {
      if (mode === 'ASSIGN') {
        await inventoryApi.assignItem({ itemId, userId, quantity });
      } else {
        await inventoryApi.borrowItem({ itemId, userId, quantity });
      }
      setItemId(0);
      onRefresh();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Asset action failed');
    }
  }

  async function handleCreateScanner() {
    try {
      const session = await inventoryApi.createScannerSession(mode);
      setScannerSession(session);
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Failed to create scanner session');
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="card">
        <div className="toolbar" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              className={`btn ${mode === 'ASSIGN' ? 'btn-primary' : ''}`}
              onClick={() => setMode('ASSIGN')}
            >
              Assign Asset
            </button>
            <button
              className={`btn ${mode === 'BORROW' ? 'btn-primary' : ''}`}
              onClick={() => setMode('BORROW')}
            >
              Borrow Item
            </button>
          </div>
          <button className="btn" onClick={handleCreateScanner}>
            <QrCode size={16} /> Create Mobile Scanner Session
          </button>
        </div>

        <form className="toolbar" onSubmit={handleSubmit}>
          <select
            value={itemId}
            onChange={(e) => setItemId(Number(e.target.value))}
            required
          >
            <option value={0}>Select Item...</option>
            {availableItems.map((i) => (
              <option key={i.id} value={i.id}>
                {i.itemCode} — {i.name} (Avail: {i.quantity})
              </option>
            ))}
          </select>

          {employees.length > 0 ? (
            <select
              value={userId}
              onChange={(e) => setUserId(Number(e.target.value))}
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.position})
                </option>
              ))}
            </select>
          ) : (
            <input
              type="number"
              min={1}
              value={userId}
              onChange={(e) => setUserId(Number(e.target.value))}
              placeholder="Employee User ID"
            />
          )}

          <input
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            style={{ width: '90px' }}
          />
          <button type="submit" className="btn btn-primary">
            {mode === 'ASSIGN' ? 'Assign' : 'Borrow'}
          </button>
        </form>

        {scannerSession && (
          <div className="badge badge-blue" style={{ padding: '0.5rem 0.75rem' }}>
            Scanner Token ({scannerSession.context}): <code>{scannerSession.token}</code>{' '}
            (expires {new Date(scannerSession.expiresAt).toLocaleTimeString()})
          </div>
        )}
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Assigned Assets ({assigned.length})</h3>
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>User ID</th>
              <th>Qty</th>
              <th>Assigned</th>
              <th>Returned</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {assigned.map((a) => (
              <tr key={a.id}>
                <td>
                  {a.item.itemCode} — {a.item.name}
                </td>
                <td>#{a.userId}</td>
                <td>{a.quantity}</td>
                <td>{new Date(a.assignDate).toLocaleDateString()}</td>
                <td>
                  {a.returnDate ? (
                    <span className="badge badge-green">
                      {new Date(a.returnDate).toLocaleDateString()}
                    </span>
                  ) : (
                    <span className="badge badge-amber">Active</span>
                  )}
                </td>
                <td>
                  {!a.returnDate && (
                    <button
                      className="btn btn-sm"
                      onClick={() => inventoryApi.returnAssigned(a.id).then(onRefresh)}
                    >
                      Return
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Borrowed Items ({borrowed.length})</h3>
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>User ID</th>
              <th>Qty (Returned)</th>
              <th>Borrowed</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {borrowed.map((b) => (
              <tr key={b.id}>
                <td>
                  {b.item.itemCode} — {b.item.name}
                </td>
                <td>#{b.userId}</td>
                <td>
                  {b.quantity} ({b.returnItems})
                </td>
                <td>{new Date(b.borrowDate).toLocaleDateString()}</td>
                <td>
                  {b.returnDate ? (
                    <span className="badge badge-green">Returned</span>
                  ) : (
                    <span className="badge badge-amber">Borrowed</span>
                  )}
                </td>
                <td>
                  {!b.returnDate && (
                    <button
                      className="btn btn-sm"
                      onClick={() =>
                        inventoryApi
                          .returnBorrowed(b.id, b.quantity - b.returnItems)
                          .then(onRefresh)
                      }
                    >
                      Return All
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
