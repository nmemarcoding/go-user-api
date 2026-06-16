function AdminTable({ columns, children, emptyState, loading }) {
  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-border bg-surface shadow-card">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border" aria-busy={loading}>
          <thead className="bg-surfaceMuted/70">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={`px-4 py-3 text-left text-xs font-bold uppercase tracking-[0.22em] text-text-muted ${
                    column.className || ''
                  }`}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading ? null : children}
          </tbody>
        </table>
      </div>
      {loading ? (
        <div className="px-5 py-10 text-center text-sm text-text-secondary">Loading data...</div>
      ) : null}
      {!loading && emptyState ? <div className="px-5 py-10">{emptyState}</div> : null}
    </div>
  );
}

export default AdminTable;
