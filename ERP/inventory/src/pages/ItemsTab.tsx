import { Barcode, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { inventoryApi } from '../api/inventoryApi';
import { SearchableSelect } from '../components/SearchableSelect';
import type { InvItem, InvItemStatus } from '../types/inventory';

interface Props {
  items: InvItem[];
  onRefresh: () => void;
  onNotify: (msg: string) => void;
  onError: (msg: string) => void;
}

const TYPE_LABELS: Record<number, string> = {
  0: 'Equipment',
  1: 'Consumable',
  2: 'Assignable Asset',
};

const STATUS_OPTIONS: {
  value: InvItemStatus;
  label: string;
  tone: 'green' | 'amber' | 'red' | 'purple';
}[] = [
  { value: 'WORKING', label: 'Working', tone: 'green' },
  { value: 'IN_STOCK', label: 'In Stock', tone: 'green' },
  { value: 'NOT_WORKING', label: 'Not Working', tone: 'red' },
  { value: 'OUT_OF_STOCK', label: 'Out of Stock', tone: 'red' },
  { value: 'FOR_RETURN', label: 'For Return', tone: 'amber' },
  { value: 'FOR_DONATION', label: 'For Donation', tone: 'amber' },
  { value: 'FOR_DISPOSAL', label: 'For Disposal', tone: 'amber' },
  { value: 'RETURNED', label: 'Returned', tone: 'purple' },
  { value: 'DONATED', label: 'Donated', tone: 'purple' },
  { value: 'DISPOSED', label: 'Disposed', tone: 'red' },
];

function getStatusTone(status: InvItemStatus): string {
  return STATUS_OPTIONS.find((o) => o.value === status)?.tone ?? 'purple';
}

const EMPTY_FORM = {
  name: '',
  brand: '',
  description: '',
  quantity: 1,
  unit: 'pcs',
  category: 'IT Equipment',
  consumable: 0,
};

export function ItemsTab({ items, onRefresh, onNotify, onError }: Props) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<InvItem | null>(null);
  const [barcodeItem, setBarcodeItem] = useState<InvItem | null>(null);
  const [restockTarget, setRestockTarget] = useState<InvItem | null>(null);
  const [restockQty, setRestockQty] = useState(10);
  const [form, setForm] = useState(EMPTY_FORM);

  const categories = Array.from(new Set(items.map((i) => i.category))).sort();

  const filtered = items.filter((item) => {
    const matchesSearch =
      !search ||
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.itemCode.toLowerCase().includes(search.toLowerCase()) ||
      (item.brand ?? '').toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());
    const matchesType =
      typeFilter === '' || item.consumable === Number(typeFilter);
    const matchesCat =
      categoryFilter === '' || item.category === categoryFilter;
    return matchesSearch && matchesType && matchesCat;
  });

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  }

  function openEdit(item: InvItem) {
    setEditing(item);
    setForm({
      name: item.name,
      brand: item.brand ?? '',
      description: item.description ?? '',
      quantity: item.quantity,
      unit: item.unit,
      category: item.category,
      consumable: item.consumable,
    });
    setShowModal(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (editing) {
        await inventoryApi.updateItem(editing.id, form);
        onNotify(`Updated ${editing.itemCode}.`);
      } else {
        const created = await inventoryApi.createItem(form);
        onNotify(`Created ${created.itemCode} — ${created.name}.`);
      }
      setShowModal(false);
      setEditing(null);
      setForm(EMPTY_FORM);
      onRefresh();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Failed to save item');
    }
  }

  async function handleDelete(item: InvItem) {
    try {
      await inventoryApi.deleteItem(item.id);
      onNotify(`Deleted ${item.itemCode}.`);
      onRefresh();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Failed to delete item');
    }
  }

  async function handleStatusChange(id: number, status: InvItemStatus) {
    try {
      await inventoryApi.updateItem(id, { status });
      onNotify('Item status updated.');
      onRefresh();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Failed to update status');
    }
  }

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

  return (
    <div className="card">
      <div className="toolbar" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <input
            placeholder="Search code, name, brand, category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ minWidth: '240px' }}
          />
          <SearchableSelect
            options={categories.map((c) => ({ value: c, label: c }))}
            value={categoryFilter}
            onChange={setCategoryFilter}
            placeholder="All Categories"
            searchPlaceholder="Filter category..."
            allowClear
            minWidth="190px"
          />
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="">All Types</option>
            <option value="0">Equipment</option>
            <option value="1">Consumable</option>
            <option value="2">Assignable Asset</option>
          </select>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> Add Item
        </button>
      </div>

      <table>
        <thead>
          <tr>
            <th>Code</th>
            <th>Name</th>
            <th>Category</th>
            <th>Type</th>
            <th>Qty</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((item) => (
            <tr key={item.id}>
              <td>
                <strong>{item.itemCode}</strong>
              </td>
              <td>
                {item.name}
                {item.brand ? ` (${item.brand})` : ''}
              </td>
              <td>{item.category}</td>
              <td>{TYPE_LABELS[item.consumable] ?? 'Unknown'}</td>
              <td>
                {item.quantity} {item.unit}
              </td>
              <td>
                <select
                  className={`status-select status-select--${getStatusTone(item.status)}`}
                  value={item.status}
                  onChange={(e) =>
                    handleStatusChange(item.id, e.target.value as InvItemStatus)
                  }
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </td>
              <td style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                <button
                  className="btn btn-sm"
                  onClick={() => {
                    setRestockTarget(item);
                    setRestockQty(10);
                  }}
                >
                  +Stock
                </button>
                <button
                  className="btn btn-sm"
                  title="Barcode Label"
                  onClick={() => setBarcodeItem(item)}
                >
                  <Barcode size={14} />
                </button>
                <button
                  className="btn btn-sm"
                  title="Edit"
                  onClick={() => openEdit(item)}
                >
                  <Pencil size={14} />
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  title="Delete"
                  onClick={() => handleDelete(item)}
                >
                  <Trash2 size={14} />
                </button>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && (
            <tr>
              <td colSpan={7} style={{ textAlign: 'center', color: 'var(--muted)' }}>
                No items found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {showModal && (
        <div className="modal-backdrop">
          <form className="modal-card" onSubmit={handleSave}>
            <h3 style={{ margin: 0 }}>
              {editing ? `Edit ${editing.itemCode}` : 'New Inventory Item'}
            </h3>
            <div className="form-grid">
              <input
                placeholder="Item Name *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              <input
                placeholder="Brand"
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
              />
              <input
                placeholder="Category *"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                required
              />
              <input
                placeholder="Unit (pcs, box, ream) *"
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                required
              />
              <input
                type="number"
                min={0}
                placeholder="Quantity *"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                required
              />
              <select
                value={form.consumable}
                onChange={(e) =>
                  setForm({ ...form, consumable: Number(e.target.value) })
                }
              >
                <option value={0}>Equipment (0)</option>
                <option value={1}>Consumable (1)</option>
                <option value={2}>Assignable Asset (2)</option>
              </select>
            </div>
            <textarea
              rows={2}
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button type="button" className="btn" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editing ? 'Update Item' : 'Save Item'}
              </button>
            </div>
          </form>
        </div>
      )}

      {restockTarget && (
        <div className="modal-backdrop">
          <form className="modal-card" onSubmit={handleRestock}>
            <h3 style={{ margin: 0 }}>Restock {restockTarget.name}</h3>
            <input
              type="number"
              min={1}
              value={restockQty}
              onChange={(e) => setRestockQty(Number(e.target.value))}
              required
            />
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

      {barcodeItem && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ textAlign: 'center' }}>
            <h3 style={{ margin: 0 }}>Asset Label — {barcodeItem.itemCode}</h3>
            <div
              style={{
                border: '1px dashed var(--border)',
                padding: '1rem',
                borderRadius: '0.5rem',
                background: 'var(--surface-muted)',
              }}
            >
              <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>
                {barcodeItem.name}
              </div>
              <div style={{ color: 'var(--muted)', fontSize: '0.8rem', marginBottom: '0.75rem' }}>
                {barcodeItem.category} {barcodeItem.brand ? `• ${barcodeItem.brand}` : ''}
              </div>
              <svg width="220" height="48" viewBox="0 0 220 48" aria-label={barcodeItem.itemCode}>
                {barcodeItem.itemCode.split('').map((ch, idx) => {
                  const w = ((ch.charCodeAt(0) + idx) % 3) + 2;
                  return (
                    <rect
                      key={`${ch}-${idx}`}
                      x={12 + idx * 24}
                      y={4}
                      width={w * 3}
                      height={38}
                      fill="currentColor"
                    />
                  );
                })}
              </svg>
              <div style={{ fontFamily: 'monospace', letterSpacing: '0.2em', fontWeight: 700 }}>
                {barcodeItem.itemCode}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }} className="no-print">
              <button className="btn" onClick={() => setBarcodeItem(null)}>
                Close
              </button>
              <button className="btn btn-primary" onClick={() => window.print()}>
                Print Label
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
