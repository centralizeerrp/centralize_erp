import { FileText, QrCode } from 'lucide-react';
import { useState } from 'react';
import { inventoryApi } from '../api/inventoryApi';
import { SearchableSelect } from '../components/SearchableSelect';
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
  onNotify: (msg: string) => void;
  onError: (msg: string) => void;
}

type AssetSubTab = 'ASSIGN' | 'BORROW' | 'HISTORY' | 'MR';

export function AssetsTab({
  items,
  employees,
  assigned,
  borrowed,
  onRefresh,
  onNotify,
  onError,
}: Props) {
  const [subTab, setSubTab] = useState<AssetSubTab>('ASSIGN');
  const [itemId, setItemId] = useState<number>(0);
  const [userId, setUserId] = useState<number>(1);
  const [quantity, setQuantity] = useState<number>(1);
  const [historyYear, setHistoryYear] = useState<string>(
    String(new Date().getFullYear()),
  );
  const [transferTarget, setTransferTarget] = useState<InvAssignedItem | null>(
    null,
  );
  const [transferToUserId, setTransferToUserId] = useState<number>(1);
  const [mrUserId, setMrUserId] = useState<number>(1);

  const [scannerSession, setScannerSession] = useState<{
    token: string;
    context: string;
    expiresAt: string;
  } | null>(null);
  const [scanCode, setScanCode] = useState('');

  const mode = subTab === 'BORROW' ? 'BORROW' : 'ASSIGN';
  const availableItems = items.filter((i) =>
    mode === 'ASSIGN' ? i.consumable === 2 && i.quantity > 0 : i.quantity > 0,
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!itemId) return;
    try {
      if (mode === 'ASSIGN') {
        await inventoryApi.assignItem({ itemId, userId, quantity });
        onNotify('Asset assigned.');
      } else {
        await inventoryApi.borrowItem({ itemId, userId, quantity });
        onNotify('Item borrowed.');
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
      onNotify(`Created ${mode} mobile scanner session (30 min).`);
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Failed to create scanner session');
    }
  }

  async function handleQuickScan(e: React.FormEvent) {
    e.preventDefault();
    if (!scannerSession || !scanCode.trim()) return;
    try {
      await inventoryApi.scanTokenAction(scannerSession.token, {
        itemCode: scanCode.trim(),
        userId,
        quantity,
      });
      onNotify(`Scanned ${scanCode.trim()} (${scannerSession.context}).`);
      setScanCode('');
      onRefresh();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Scan action failed');
    }
  }

  async function handleTransfer(e: React.FormEvent) {
    e.preventDefault();
    if (!transferTarget) return;
    try {
      await inventoryApi.transferAssigned(transferTarget.id, transferToUserId);
      onNotify(`Transferred ${transferTarget.item.itemCode} to user #${transferToUserId}.`);
      setTransferTarget(null);
      onRefresh();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Transfer failed');
    }
  }

  const activeAssigned = assigned.filter((a) => !a.returnDate);
  const activeBorrowed = borrowed.filter((b) => !b.returnDate);

  const getEmployeeName = (id: number, fallback?: string) =>
    fallback ?? employees.find((e) => e.id === id)?.name ?? 'N/A';

  const historyRows = [
    ...assigned.map((a) => ({
      key: `a-${a.id}`,
      type: 'Assign',
      code: a.item.itemCode,
      name: a.item.name,
      userName: getEmployeeName(a.userId, a.userName),
      qty: a.quantity,
      date: a.assignDate,
      returnDate: a.returnDate,
    })),
    ...borrowed.map((b) => ({
      key: `b-${b.id}`,
      type: 'Borrow',
      code: b.item.itemCode,
      name: b.item.name,
      userName: getEmployeeName(b.userId, b.userName),
      qty: b.quantity,
      date: b.borrowDate,
      returnDate: b.returnDate,
    })),
  ]
    .filter((row) =>
      !historyYear ? true : new Date(row.date).getFullYear() === Number(historyYear),
    )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const mrItems = activeAssigned.filter((a) => a.userId === mrUserId);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="card">
        <div className="subtabs" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            <button
              className={`btn ${subTab === 'ASSIGN' ? 'btn-primary' : ''}`}
              onClick={() => setSubTab('ASSIGN')}
            >
              Assign ({activeAssigned.length})
            </button>
            <button
              className={`btn ${subTab === 'BORROW' ? 'btn-primary' : ''}`}
              onClick={() => setSubTab('BORROW')}
            >
              Borrow ({activeBorrowed.length})
            </button>
            <button
              className={`btn ${subTab === 'HISTORY' ? 'btn-primary' : ''}`}
              onClick={() => setSubTab('HISTORY')}
            >
              History
            </button>
            <button
              className={`btn ${subTab === 'MR' ? 'btn-primary' : ''}`}
              onClick={() => setSubTab('MR')}
            >
              <FileText size={15} /> Generate MR
            </button>
          </div>
          {(subTab === 'ASSIGN' || subTab === 'BORROW') && (
            <button className="btn" onClick={handleCreateScanner}>
              <QrCode size={16} /> Mobile Scanner Session
            </button>
          )}
        </div>

        {(subTab === 'ASSIGN' || subTab === 'BORROW') && (
          <>
            <form className="toolbar" onSubmit={handleSubmit}>
              <SearchableSelect
                options={availableItems.map((i) => ({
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

              {employees.length > 0 ? (
                <SearchableSelect
                  options={employees.map((emp) => ({
                    value: emp.id,
                    label: emp.name,
                    sublabel: emp.position,
                  }))}
                  value={userId}
                  onChange={(val) => setUserId(Number(val) || 1)}
                  placeholder="Select Employee..."
                  searchPlaceholder="Search employee..."
                  minWidth="220px"
                />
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
                {subTab === 'ASSIGN' ? 'Assign Asset' : 'Borrow Item'}
              </button>
            </form>

            {scannerSession && (
              <form
                className="toolbar"
                onSubmit={handleQuickScan}
                style={{
                  background: 'var(--brand-soft)',
                  padding: '0.75rem',
                  borderRadius: '0.5rem',
                  border: '1px solid var(--border)',
                }}
              >
                <span className="badge badge-blue">
                  Session ({scannerSession.context}): {scannerSession.token.slice(0, 12)}...
                </span>
                <input
                  placeholder="Scan or enter ITM00001..."
                  value={scanCode}
                  onChange={(e) => setScanCode(e.target.value)}
                  required
                />
                <button type="submit" className="btn btn-primary btn-sm">
                  Execute Scan
                </button>
              </form>
            )}
          </>
        )}

        {subTab === 'ASSIGN' && (
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Employee</th>
                <th>Qty</th>
                <th>Assigned</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {activeAssigned.map((a) => (
                <tr key={a.id}>
                  <td>
                    <strong>{a.item.itemCode}</strong> — {a.item.name}
                  </td>
                  <td>{getEmployeeName(a.userId, a.userName)}</td>
                  <td>{a.quantity}</td>
                  <td>{new Date(a.assignDate).toLocaleDateString()}</td>
                  <td style={{ display: 'flex', gap: '0.35rem' }}>
                    <button
                      className="btn btn-sm"
                      onClick={() =>
                        inventoryApi
                          .returnAssigned(a.id)
                          .then(() => {
                            onNotify('Assigned item returned.');
                            onRefresh();
                          })
                          .catch((err) => onError(err.message))
                      }
                    >
                      Return
                    </button>
                    <button
                      className="btn btn-sm"
                      onClick={() => {
                        setTransferTarget(a);
                        setTransferToUserId(1);
                      }}
                    >
                      Transfer
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() =>
                        inventoryApi
                          .disposeAssigned(a.id)
                          .then(() => {
                            onNotify('Assigned item disposed.');
                            onRefresh();
                          })
                          .catch((err) => onError(err.message))
                      }
                    >
                      Dispose
                    </button>
                  </td>
                </tr>
              ))}
              {activeAssigned.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--muted)' }}>
                    No active assigned assets.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}

        {subTab === 'BORROW' && (
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Employee</th>
                <th>Qty (Returned)</th>
                <th>Borrowed</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {activeBorrowed.map((b) => (
                <tr key={b.id}>
                  <td>
                    <strong>{b.item.itemCode}</strong> — {b.item.name}
                  </td>
                  <td>{getEmployeeName(b.userId, b.userName)}</td>
                  <td>
                    {b.quantity} ({b.returnItems})
                  </td>
                  <td>{new Date(b.borrowDate).toLocaleDateString()}</td>
                  <td style={{ display: 'flex', gap: '0.35rem' }}>
                    <button
                      className="btn btn-sm"
                      onClick={() =>
                        inventoryApi
                          .returnBorrowed(b.id, b.quantity - b.returnItems)
                          .then(() => {
                            onNotify('Borrowed item returned.');
                            onRefresh();
                          })
                          .catch((err) => onError(err.message))
                      }
                    >
                      Return All
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() =>
                        inventoryApi
                          .disposeBorrowed(b.id)
                          .then(() => {
                            onNotify('Borrowed item disposed.');
                            onRefresh();
                          })
                          .catch((err) => onError(err.message))
                      }
                    >
                      Dispose
                    </button>
                  </td>
                </tr>
              ))}
              {activeBorrowed.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--muted)' }}>
                    No active borrowed items.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}

        {subTab === 'HISTORY' && (
          <>
            <div className="toolbar">
              <label>
                Filter Year:{' '}
                <input
                  type="number"
                  value={historyYear}
                  onChange={(e) => setHistoryYear(e.target.value)}
                  style={{ width: '100px' }}
                />
              </label>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Item</th>
                  <th>Employee</th>
                  <th>Qty</th>
                  <th>Issued</th>
                  <th>Returned</th>
                </tr>
              </thead>
              <tbody>
                {historyRows.map((row) => (
                  <tr key={row.key}>
                    <td>
                      <span className="badge badge-blue">{row.type}</span>
                    </td>
                    <td>
                      <strong>{row.code}</strong> — {row.name}
                    </td>
                    <td>{row.userName}</td>
                    <td>{row.qty}</td>
                    <td>{new Date(row.date).toLocaleDateString()}</td>
                    <td>
                      {row.returnDate
                        ? new Date(row.returnDate).toLocaleDateString()
                        : 'Active'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {subTab === 'MR' && (
          <div>
            <div className="toolbar no-print">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>Employee:</span>
                {employees.length > 0 ? (
                  <SearchableSelect
                    options={employees.map((emp) => ({
                      value: emp.id,
                      label: emp.name,
                      sublabel: emp.position,
                    }))}
                    value={mrUserId}
                    onChange={(val) => setMrUserId(Number(val) || 1)}
                    placeholder="Select Employee..."
                    searchPlaceholder="Search employee..."
                    minWidth="230px"
                  />
                ) : (
                  <input
                    type="number"
                    min={1}
                    value={mrUserId}
                    onChange={(e) => setMrUserId(Number(e.target.value))}
                    style={{ width: '100px' }}
                  />
                )}
              </div>
              <button className="btn btn-primary" onClick={() => window.print()}>
                Print Memorandum Receipt
              </button>
            </div>

            <div style={{ border: '1px solid var(--border)', padding: '1.25rem', borderRadius: '0.5rem' }}>
              <h3 style={{ marginTop: 0 }}>
                Memorandum Receipt (MR) — {getEmployeeName(mrUserId)}
              </h3>
              <p style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>
                Generated on {new Date().toLocaleDateString()}
              </p>
              <table>
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Item</th>
                    <th>Category</th>
                    <th>Qty</th>
                    <th>Assigned Date</th>
                  </tr>
                </thead>
                <tbody>
                  {mrItems.map((m) => (
                    <tr key={m.id}>
                      <td>{m.item.itemCode}</td>
                      <td>{m.item.name}</td>
                      <td>{m.item.category}</td>
                      <td>{m.quantity} {m.item.unit}</td>
                      <td>{new Date(m.assignDate).toLocaleDateString()}</td>
                    </tr>
                  ))}
                  {mrItems.length === 0 && (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', color: 'var(--muted)' }}>
                        No active assigned assets for {getEmployeeName(mrUserId)}.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {transferTarget && (
        <div className="modal-backdrop">
          <form className="modal-card" onSubmit={handleTransfer}>
            <h3 style={{ margin: 0 }}>
              Transfer {transferTarget.item.itemCode} — {transferTarget.item.name}
            </h3>
            <div>
              <div style={{ marginBottom: '0.35rem', fontSize: '0.84rem' }}>
                Transfer To Employee
              </div>
              {employees.length > 0 ? (
                <SearchableSelect
                  options={employees.map((emp) => ({
                    value: emp.id,
                    label: emp.name,
                    sublabel: emp.position,
                  }))}
                  value={transferToUserId}
                  onChange={(val) => setTransferToUserId(Number(val) || 1)}
                  placeholder="Select Employee..."
                  searchPlaceholder="Search employee..."
                  minWidth="100%"
                />
              ) : (
                <input
                  type="number"
                  min={1}
                  value={transferToUserId}
                  onChange={(e) => setTransferToUserId(Number(e.target.value))}
                  style={{ width: '100%' }}
                  required
                />
              )}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button type="button" className="btn" onClick={() => setTransferTarget(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Confirm Transfer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
