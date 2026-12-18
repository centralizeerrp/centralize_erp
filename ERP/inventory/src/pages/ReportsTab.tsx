import { Download } from 'lucide-react';
import { useState } from 'react';
import { inventoryApi } from '../api/inventoryApi';
import type { ReportsData } from '../types/inventory';

interface Props {
  reports: ReportsData | null;
  onYearChange: (data: ReportsData) => void;
  onError: (msg: string) => void;
}

export function ReportsTab({ reports, onYearChange, onError }: Props) {
  const [year, setYear] = useState(
    reports?.year ?? new Date().getFullYear(),
  );

  async function handleYearReload(nextYear: number) {
    setYear(nextYear);
    try {
      const res = await inventoryApi.getReports(nextYear);
      onYearChange(res);
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Failed to load report');
    }
  }

  function exportCsv() {
    if (!reports) return;
    const header = 'Item Code,Name,Category,Total Approved Requested Qty\n';
    const rows = reports.mostRequested
      .map(
        (r) =>
          `"${r.itemCode}","${r.name.replace(/"/g, '""')}","${r.category}",${r.totalRequested}`,
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wah-inventory-report-${reports.year}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!reports) return <div className="card">Loading reports...</div>;

  return (
    <div className="card">
      <div className="toolbar" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <h3 style={{ margin: 0 }}>
            Stock Reports ({reports.year}) — Catalog Items: {reports.totalItems}
          </h3>
          <input
            type="number"
            value={year}
            onChange={(e) => void handleYearReload(Number(e.target.value))}
            style={{ width: '95px' }}
          />
        </div>
        <button className="btn btn-primary" onClick={exportCsv}>
          <Download size={15} /> Export CSV
        </button>
      </div>

      <table>
        <thead>
          <tr>
            <th>Code</th>
            <th>Item Name</th>
            <th>Category</th>
            <th>Total Approved Requested Qty</th>
          </tr>
        </thead>
        <tbody>
          {reports.mostRequested.map((row) => (
            <tr key={row.itemId}>
              <td><strong>{row.itemCode}</strong></td>
              <td>{row.name}</td>
              <td>{row.category}</td>
              <td>{row.totalRequested}</td>
            </tr>
          ))}
          {reports.mostRequested.length === 0 && (
            <tr>
              <td colSpan={4} style={{ textAlign: 'center', color: 'var(--muted)' }}>
                No approved requests recorded for {reports.year}.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
