import { useState } from 'react';
import { inventoryApi } from '../api/inventoryApi';
import type { InvItem, InvItemRequest } from '../types/inventory';

interface Props {
  items: InvItem[];
  requests: InvItemRequest[];
  onRefresh: () => void;
  onError: (msg: string) => void;
}

export function RequestsTab({ items, requests, onRefresh, onError }: Props) {
  const [itemId, setItemId] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState('');
  const [forBorrowing, setForBorrowing] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!itemId) return;
    try {
      await inventoryApi.createRequests([
        { itemId, quantity, reason: reason || undefined, forBorrowing },
      ]);
      setItemId(0);
      setReason('');
      onRefresh();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Request failed');
    }
  }

  async function handleDecision(id: number, status: 'APPROVED' | 'REJECTED') {
    try {
      await inventoryApi.updateRequestStatus(id, status);
      onRefresh();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Failed to update request');
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <form className="card toolbar" onSubmit={handleSubmit}>
        <select
          value={itemId}
          onChange={(e) => setItemId(Number(e.target.value))}
          required
        >
          <option value={0}>Select Item to Request...</option>
          {items
            .filter((i) => i.quantity > 0)
            .map((i) => (
              <option key={i.id} value={i.id}>
                {i.itemCode} — {i.name} (Avail: {i.quantity})
              </option>
            ))}
        </select>
        <input
          type="number"
          min={1}
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          style={{ width: '90px' }}
        />
        <input
          placeholder="Reason"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <input
            type="checkbox"
            checked={forBorrowing}
            onChange={(e) => setForBorrowing(e.target.checked)}
          />
          For Borrowing
        </label>
        <button type="submit" className="btn btn-primary">
          Submit Request
        </button>
      </form>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Item Requests</h3>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Item</th>
              <th>Qty</th>
              <th>Type</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((r) => (
              <tr key={r.id}>
                <td>#{r.id}</td>
                <td>
                  {r.item.itemCode} — {r.item.name}
                </td>
                <td>{r.quantity}</td>
                <td>{r.forBorrowing ? 'Borrowing' : 'Consumption'}</td>
                <td>{r.reason ?? '—'}</td>
                <td>
                  <span
                    className={`badge ${
                      r.status === 'APPROVED'
                        ? 'badge-green'
                        : r.status === 'REJECTED'
                          ? 'badge-red'
                          : 'badge-amber'
                    }`}
                  >
                    {r.status}
                  </span>
                </td>
                <td style={{ display: 'flex', gap: '0.35rem' }}>
                  {r.status === 'PENDING' && (
                    <>
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => handleDecision(r.id, 'APPROVED')}
                      >
                        Approve
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDecision(r.id, 'REJECTED')}
                      >
                        Reject
                      </button>
                    </>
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
