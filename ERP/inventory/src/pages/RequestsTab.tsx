import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { inventoryApi } from '../api/inventoryApi';
import { SearchableSelect } from '../components/SearchableSelect';
import type { InvItem, InvItemRequest } from '../types/inventory';

interface Props {
  items: InvItem[];
  requests: InvItemRequest[];
  onRefresh: () => void;
  onNotify: (msg: string) => void;
  onError: (msg: string) => void;
}

interface CartLine {
  itemId: number;
  itemLabel: string;
  quantity: number;
  reason: string;
  forBorrowing: boolean;
}

export function RequestsTab({
  items,
  requests,
  onRefresh,
  onNotify,
  onError,
}: Props) {
  const [itemId, setItemId] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState('');
  const [forBorrowing, setForBorrowing] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);

  function addToCart(e: React.FormEvent) {
    e.preventDefault();
    const chosen = items.find((i) => i.id === itemId);
    if (!chosen) return;
    setCart((prev) => [
      ...prev,
      {
        itemId: chosen.id,
        itemLabel: `${chosen.itemCode} — ${chosen.name}`,
        quantity,
        reason,
        forBorrowing,
      },
    ]);
    setItemId(0);
    setQuantity(1);
    setReason('');
  }

  async function submitCart() {
    if (cart.length === 0) return;
    try {
      await inventoryApi.createRequests(
        cart.map((c) => ({
          itemId: c.itemId,
          quantity: c.quantity,
          reason: c.reason || undefined,
          forBorrowing: c.forBorrowing,
        })),
      );
      onNotify(`Submitted ${cart.length} item request(s).`);
      setCart([]);
      onRefresh();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Request submission failed');
    }
  }

  async function handleDecision(id: number, status: 'APPROVED' | 'REJECTED') {
    try {
      await inventoryApi.updateRequestStatus(id, status);
      onNotify(`Request #${id} ${status.toLowerCase()}.`);
      onRefresh();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Failed to update request');
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Request Cart</h3>
        <form className="toolbar" onSubmit={addToCart}>
          <SearchableSelect
            options={items
              .filter((i) => i.quantity > 0)
              .map((i) => ({
                value: i.id,
                label: `${i.itemCode} — ${i.name}`,
                sublabel: `Avail: ${i.quantity}`,
              }))}
            value={itemId || ''}
            onChange={(val) => setItemId(Number(val) || 0)}
            placeholder="Select Item..."
            searchPlaceholder="Search item code or name..."
            minWidth="260px"
          />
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
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.84rem' }}>
            <input
              type="checkbox"
              checked={forBorrowing}
              onChange={(e) => setForBorrowing(e.target.checked)}
            />
            For Borrowing
          </label>
          <button type="submit" className="btn">
            <Plus size={15} /> Add to Cart
          </button>
        </form>

        {cart.length > 0 && (
          <div style={{ marginTop: '0.75rem' }}>
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Qty</th>
                  <th>Type</th>
                  <th>Reason</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {cart.map((c, idx) => (
                  <tr key={`${c.itemId}-${idx}`}>
                    <td>{c.itemLabel}</td>
                    <td>{c.quantity}</td>
                    <td>{c.forBorrowing ? 'Borrowing' : 'Consumption'}</td>
                    <td>{c.reason || '—'}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() =>
                          setCart((prev) => prev.filter((_, i) => i !== idx))
                        }
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.75rem' }}>
              <button className="btn btn-primary" onClick={submitCart}>
                Submit {cart.length} Request(s)
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Approval Queue</h3>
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
                  <strong>{r.item.itemCode}</strong> — {r.item.name}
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
