import { useState } from 'react';
import { inventoryApi } from '../api/inventoryApi';
import type { InvItem, InvItemStatus } from '../types/inventory';

interface Props {
  items: InvItem[];
  onRefresh: () => void;
  onNotify?: (msg: string) => void;
  onError: (msg: string) => void;
}

type QueueFilter = 'ALL' | 'FOR_DISPOSAL' | 'FOR_DONATION' | 'FOR_RETURN';

const TARGET_MAP: Partial<Record<InvItemStatus, InvItemStatus>> = {
  FOR_DISPOSAL: 'DISPOSED',
  FOR_DONATION: 'DONATED',
  FOR_RETURN: 'RETURNED',
};

export function DocumentsTab({ items, onRefresh, onNotify, onError }: Props) {
  const [filter, setFilter] = useState<QueueFilter>('ALL');

  const pendingDocs = items.filter((i) => {
    const isDoc =
      i.status === 'FOR_DISPOSAL' ||
      i.status === 'FOR_DONATION' ||
      i.status === 'FOR_RETURN';
    if (!isDoc) return false;
    return filter === 'ALL' || i.status === filter;
  });

  async function finalize(item: InvItem) {
    const nextStatus = TARGET_MAP[item.status];
    if (!nextStatus) return;
    try {
      await inventoryApi.bulkUpdateStatus([item.id], nextStatus);
      onNotify?.(`${item.itemCode} marked ${nextStatus}.`);
      onRefresh();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Failed to finalize status');
    }
  }

  async function finalizeAllVisible() {
    if (filter === 'ALL' || pendingDocs.length === 0) return;
    const nextStatus = TARGET_MAP[filter];
    if (!nextStatus) return;
    try {
      await inventoryApi.bulkUpdateStatus(
        pendingDocs.map((d) => d.id),
        nextStatus,
      );
      onNotify?.(`${pendingDocs.length} item(s) marked ${nextStatus}.`);
      onRefresh();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Bulk finalize failed');
    }
  }

  return (
    <div className="card">
      <div className="subtabs" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          <button
            className={`btn ${filter === 'ALL' ? 'btn-primary' : ''}`}
            onClick={() => setFilter('ALL')}
          >
            All Queued
          </button>
          <button
            className={`btn ${filter === 'FOR_DISPOSAL' ? 'btn-primary' : ''}`}
            onClick={() => setFilter('FOR_DISPOSAL')}
          >
            For Disposal
          </button>
          <button
            className={`btn ${filter === 'FOR_DONATION' ? 'btn-primary' : ''}`}
            onClick={() => setFilter('FOR_DONATION')}
          >
            For Donation
          </button>
          <button
            className={`btn ${filter === 'FOR_RETURN' ? 'btn-primary' : ''}`}
            onClick={() => setFilter('FOR_RETURN')}
          >
            For Return
          </button>
        </div>

        {filter !== 'ALL' && pendingDocs.length > 0 && (
          <button className="btn btn-primary btn-sm" onClick={finalizeAllVisible}>
            Finalize All ({pendingDocs.length})
          </button>
        )}
      </div>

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
              <td><strong>{item.itemCode}</strong></td>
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
              <td colSpan={6} style={{ textAlign: 'center', color: 'var(--muted)' }}>
                No items queued in this document view.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
