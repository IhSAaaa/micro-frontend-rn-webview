/**
 * Table Component
 */

import React from 'react';

export interface Column<T> {
  key: keyof T | string;
  title: string;
  width?: string | number;
  render?: (value: unknown, record: T, index: number) => React.ReactNode;
}

export interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  rowKey: keyof T;
  loading?: boolean;
  emptyText?: string;
  onRowClick?: (record: T, index: number) => void;
  className?: string;
}

export function Table<T extends Record<string, unknown>>({
  columns,
  data,
  rowKey,
  loading = false,
  emptyText = 'No data available',
  onRowClick,
  className,
}: TableProps<T>): React.ReactElement {
  const tableStyles: React.CSSProperties = {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '14px',
  };

  const thStyles: React.CSSProperties = {
    padding: '12px 16px',
    textAlign: 'left',
    fontWeight: 600,
    color: '#374151',
    backgroundColor: '#f9fafb',
    borderBottom: '1px solid #e5e7eb',
  };

  const tdStyles: React.CSSProperties = {
    padding: '12px 16px',
    borderBottom: '1px solid #e5e7eb',
    color: '#1f2937',
  };

  const rowStyles: React.CSSProperties = {
    cursor: onRowClick ? 'pointer' : 'default',
    transition: 'background-color 0.2s ease',
  };

  const emptyStyles: React.CSSProperties = {
    padding: '40px',
    textAlign: 'center',
    color: '#6b7280',
  };

  const loadingStyles: React.CSSProperties = {
    padding: '40px',
    textAlign: 'center',
    color: '#6b7280',
  };

  const getValue = (record: T, key: keyof T | string): unknown => {
    const keys = String(key).split('.');
    let value: unknown = record;
    for (const k of keys) {
      if (value && typeof value === 'object') {
        value = (value as Record<string, unknown>)[k];
      } else {
        return undefined;
      }
    }
    return value;
  };

  return (
    <div style={{ overflowX: 'auto' }} className={className}>
      <table style={tableStyles}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={String(column.key)}
                style={{ ...thStyles, width: column.width }}
              >
                {column.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length} style={loadingStyles}>
                Loading...
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} style={emptyStyles}>
                {emptyText}
              </td>
            </tr>
          ) : (
            data.map((record, index) => (
              <tr
                key={String(record[rowKey])}
                style={rowStyles}
                onClick={() => onRowClick?.(record, index)}
              >
                {columns.map((column) => {
                  const value = getValue(record, column.key);
                  return (
                    <td key={String(column.key)} style={tdStyles}>
                      {column.render
                        ? column.render(value, record, index)
                        : String(value ?? '')}
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Table;
