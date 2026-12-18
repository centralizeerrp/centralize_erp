import type { ReportsData } from '../types/inventory';

interface Props {
  reports: ReportsData | null;
}

export function ReportsTab({ reports }: Props) {
  if (!reports) return <div className="card">Loading reports...</div>;

  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>
        Most Requested Items ({reports.year}) — Total Catalog Items: {reports.totalItems}
      </h3>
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
              <td>{row.itemCode}</td>
              <td>{row.name}</td>
              <td>{row.category}</td>
              <td>{row.totalRequested}</td>
            </tr>
          ))}
          {reports.mostRequested.length === 0 && (
            <tr>
              <td colSpan={4} style={{ textAlign: 'center', color: '#64748b' }}>
                No approved requests recorded for {reports.year}.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
