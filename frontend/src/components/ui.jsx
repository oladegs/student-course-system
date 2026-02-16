import Alert from "react-bootstrap/Alert";

export function Notice({ message, tone = "info" }) {
  if (!message) return null;
  const variant =
    tone === "error" ? "danger" : tone === "success" ? "success" : "info";
  return (
    <Alert
      className={`notice notice-${tone}`}
      variant={variant}
      role="status"
      aria-live="polite"
    >
      {message}
    </Alert>
  );
}

export function Section({ title, subtitle, children }) {
  return (
    <section className="panel">
      <div className="panel-header">
        <h2>{title}</h2>
        {subtitle ? <p>{subtitle}</p> : null}
      </div>
      {children}
    </section>
  );
}

export function DataTable({ columns, rows, emptyText, ariaLabel }) {
  if (!rows || rows.length === 0) {
    return <div className="empty-state">{emptyText}</div>;
  }
  return (
    <div className="table-wrap">
      <table aria-label={ariaLabel || "Data table"}>
        {ariaLabel ? <caption className="sr-only">{ariaLabel}</caption> : null}
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr key={row.id || row._id || idx}>
              {columns.map((col) => (
                <td key={col.key}>
                  {typeof col.render === "function"
                    ? col.render(row)
                    : row[col.key] ?? "N/A"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
