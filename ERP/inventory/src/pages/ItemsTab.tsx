import { Plus } from 'lucide-react';
import { useState } from 'react';
import { inventoryApi } from '../api/inventoryApi';
import type { InvItem, InvItemStatus } from '../types/inventory';

interface Props {
  items: InvItem[];
  onRefresh: () => void;
  onError: (msg: string) => void;
}

const TYPE_LABELS: Record<number, string> = {
  0: 'Equipment',
  1: 'Consumable',
  2: 'Assignable Asset',
};

const EMPTY_FORM = {
  name: '',
  brand: '',
  description: '',
  quantity: 1,
  unit: 'pcs',
  category: 'IT Equipment',
  consumable: 0,
};

export function ItemsTab({ items, onRefresh, onError }: Props) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const filtered = items.filter((item) => {
    const matchesSearch =
      !search ||
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.itemCode.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());
    const matchesType =
      typeFilter === '' || item.consumable === Number(typeFilter);
    return matchesSearch && matchesType;
  });

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    try {
      await inventoryApi.createItem(form);
      setShowModal(false);
      setForm(EMPTY_FORM);
      onRefresh();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Failed to create item');
    }
  }

  async function handleStatusChange(id: number, status: InvItemStatus) {
    try {
      await inventoryApi.updateItem(id, { status });
      onRefresh();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Failed to update status');
    }
  }

  return (
    <div className="card">
      <div className="toolbar" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <input
            placeholder="Search code, name, category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ minWidth: '240px' }}
          />
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="">All Types</option>
            <option value="0">Equipment</option>
            <option value="1">Consumable</option>
            <option value="2">Assignable Asset</option>
          </select>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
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
            <th>Quick Action</th>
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
                <span className="badge badge-blue">{item.status}</span>
              </td>
              <td>
                <select
                  value={item.status}
                  onChange={(e) =>
                    handleStatusChange(item.id, e.target.value as InvItemStatus)
                  }
                >
                  <option value="WORKING">WORKING</option>
                  <option value="NOT_WORKING">NOT_WORKING</option>
                  <option value="IN_STOCK">IN_STOCK</option>
                  <option value="OUT_OF_STOCK">OUT_OF_STOCK</option>
                  <option value="FOR_RETURN">FOR_RETURN</option>
                  <option value="FOR_DONATION">FOR_DONATION</option>
                  <option value="FOR_DISPOSAL">FOR_DISPOSAL</option>
                </select>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && (
            <tr>
              <td colSpan={7} style={{ textAlign: 'center', color: '#64748b' }}>
                No items found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {showModal && (
        <div className="modal-backdrop">
          <form className="modal-card" onSubmit={handleCreate}>
            <h3 style={{ margin: 0 }}>New Inventory Item</h3>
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
                Save Item
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
