import { useState } from 'react';
import { inventoryApi } from '../api/inventoryApi';
import type {
  InvAssignedItem,
  InvBorrowedItem,
  InvItemRequest,
} from '../types/inventory';

interface Props {
  assigned: InvAssignedItem[];
  borrowed: InvBorrowedItem[];
  requests: InvItemRequest[];
  currentUserId?: number;
  onRefresh: () => void;
  onNotify: (msg: string) => void;
  onError: (msg: string) => void;
}

export function MyItemsTab({
  assigned,
  borrowed,
  requests,
  currentUserId = 1,
  onRefresh,
  onNotify,
  onError,
}: Props) {
  const [section, setSection] = useState<'ASSIGNED' | 'BORROWED' | 'REQUESTS'>(
    'ASSIGNED',
  );

  const myAssigned = assigned.filter((a) => a.userId === currentUserId);
  const myBorrowed = borrowed.filter((b) => b.userId === currentUserId);
  const myRequests = requests.filter((r) => r.userId === currentUserId);

  async function handleCancel(id: number) {
    try {
      await inventoryApi.cancelRequest(id);
      onNotify('Pending request cancelled.');
      onRefresh();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Failed to cancel request');
    }
  }

  return (
    <div className="card">
      <div className="subtabs">
        <button
          className={`btn ${section === 'ASSIGNED' ? 'btn-primary' : ''}`}
          onClick={() => setSection('ASSIGNED')}
        >
          My Assigned ({myAssigned.length})
        </button>
        <button
          className={`btn ${section === 'BORROWED' ? 'btn-primary' : ''}`}
          onClick={() => setSection('BORROWED')}
        >
          My Borrowed ({myBorrowed.length})
        </button>
        <button
          className={`btn ${section === 'REQUESTS' ? 'btn-primary' : ''}`}
          onClick={() => setSection('REQUESTS')}
        >
          My Requests ({myRequests.length})
        </button>
      </div>

      {section === 'ASSIGNED' && (
        <table>
          <thead>
            <tr>
              <th>Code</th>
              <th>Item</th>
              <th>Category</th>
              <th>Qty</th>
              <th>Assigned Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {myAssigned.map((a) => (
              <tr key={a.id}>
                <td><strong>{a.item.itemCode}</strong></td>
                <td>{a.item.name}</td>
                <td>{a.item.category}</td>
                <td>{a.quantity} {a.item.unit}</td>
                <td>{new Date(a.assignDate).toLocaleDateString()}</td>
                <td>
                  {a.returnDate ? (
                    <span className="badge badge-green">Returned</span>
                  ) : (
                    <span className="badge badge-blue">In Possession</span>
                  )}
                </td>
              </tr>
            ))}
            {myAssigned.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', color: 'var(--muted)' }}>
                  No assigned items for user #{currentUserId}.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {section === 'BORROWED' && (
        <table>
          <thead>
            <tr>
              <th>Code</th>
              <th>Item</th>
              <th>Borrowed Qty</th>
              <th>Returned Qty</th>
              <th>Borrow Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {myBorrowed.map((b) => (
              <tr key={b.id}>
                <td><strong>{b.item.itemCode}</strong></td>
                <td>{b.item.name}</td>
                <td>{b.quantity}</td>
                <td>{b.returnItems}</td>
                <td>{new Date(b.borrowDate).toLocaleDateString()}</td>
                <td>
                  {b.returnDate ? (
                    <span className="badge badge-green">Returned</span>
                  ) : (
                    <span className="badge badge-amber">Active Borrow</span>
                  )}
                </td>
              </tr>
            ))}
            {myBorrowed.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', color: 'var(--muted)' }}>
                  No borrowed items for user #{currentUserId}.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {section === 'REQUESTS' && (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Item</th>
              <th>Qty</th>
              <th>Type</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {myRequests.map((r) => (
              <tr key={r.id}>
                <td>#{r.id}</td>
                <td>{r.item.itemCode} — {r.item.name}</td>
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
                <td>
                  {r.status === 'PENDING' && (
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleCancel(r.id)}
                    >
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {myRequests.length === 0 && (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', color: 'var(--muted)' }}>
                  No requests submitted yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
