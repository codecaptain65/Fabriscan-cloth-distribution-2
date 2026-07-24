import { tokens } from '../../styles/tokens';

export const Table = ({ columns = [], data = [], className = '', ...props }) => {
  const wrapperStyle = {
    width: '100%',
    overflowX: 'auto',
    borderRadius: tokens.borderRadius.lg,
    boxShadow: tokens.shadows.sm,
  };

  const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse',
    backgroundColor: tokens.colors.white,
    minWidth: '600px',
  };

  const headerStyle = {
    textAlign: 'left',
    backgroundColor: tokens.colors.gray[100],
    color: tokens.colors.gray[800],
    padding: `${tokens.spacing.md} ${tokens.spacing.lg}`,
    borderBottom: `1px solid ${tokens.colors.gray[200]}`,
    fontSize: tokens.fontSize.sm,
    fontWeight: tokens.fontWeight.semibold,
  };

  const cellStyle = {
    padding: `${tokens.spacing.md} ${tokens.spacing.lg}`,
    borderBottom: `1px solid ${tokens.colors.gray[200]}`,
    fontSize: tokens.fontSize.base,
    color: tokens.colors.gray[700],
  };

  const emptyStyle = {
    padding: tokens.spacing.lg,
    textAlign: 'center',
    color: tokens.colors.gray[500],
    fontSize: tokens.fontSize.base,
  };

  return (
    <div style={wrapperStyle} className={className}>
      <table style={tableStyle} {...props}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key || column.label} style={headerStyle}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} style={emptyStyle}>
                No records available.
              </td>
            </tr>
          ) : (
            data.map((row, rowIndex) => (
              <tr key={row.id || rowIndex}>
                {columns.map((column) => (
                  <td key={column.key || column.label} style={cellStyle}>
                    {column.render ? column.render(row) : row[column.key] ?? ''}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};
