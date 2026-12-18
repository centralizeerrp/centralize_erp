import { inventoryApi } from '../api/inventoryApi';
import type { InvItem, InvItemStatus } from '../types/inventory';

interface Props {
  items: InvItem[];
  onRefresh: () => void;
  onError: (msg: string) => void;
}

const TARGET_MAP: Partial<Record<InvItemStatus, InvItemStatus>> = {
  FOR_DISPOSAL: 'DISPOSED',
  FOR_DONATION: 'DONATED',
  FOR_RETURN: 'RETURNED',
};

export function DocumentsTab({ items, onRefresh, onError }: Props) {
  const pendingDocs = items.filter(
    (i) =>
      i.status === 'FOR_DISPOSAL' ||
      i.status === 'FOR_DONATION' ||
      i.status === 'FOR_RETURN',
  );

  async function finalize(item: InvItem) {
    const nextStatus = TARGET_MAP[item.status];
    if (!nextStatus) return;
    try {
      await inventoryApi.bulkUpdateStatus([item.id], nextStatus);
      onRefresh();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Failed to finalize status');
    }
  }

  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>
        Documents Queue (For Disposal / For Donation / For Return)
      </h3>
      <table>
        <thead>
          <tr>
            <th>Code</th>
            <th>Name</th>
            <th>Category</th>
            <th>Qty</th>
            <th>Current Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {pendingDocs.map((item) => (
            <tr key={item.id}>
              <td>{item.itemCode}</td>
              <td>{item.name}</td>
              <td>{item.category}</td>
              <td>{item.quantity}</td>
              <td>
                <span className="badge badge-amber">{item.status}</span>
              </td>
              <td>
                <button className="btn btn-sm btn-primary" onClick={() => finalize(item)}>
                  Mark {TARGET_MAP[item.status]}
                </button>
              </td>
            </tr>
          ))}
          {pendingDocs.length === 0 && (
            <tr>
              <td colSpan={6} style={{ textAlign: 'center', color: '#64748b' }}>
                No items queued for disposal, donation, or return.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
