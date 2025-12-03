/**
 * Badge Component
 */

import React from 'react';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md';
  className?: string;
}

const variantStyles: Record<string, React.CSSProperties> = {
  default: {
    backgroundColor: '#e5e7eb',
    color: '#374151',
  },
  success: {
    backgroundColor: '#d1fae5',
    color: '#065f46',
  },
  warning: {
    backgroundColor: '#fef3c7',
    color: '#92400e',
  },
  danger: {
    backgroundColor: '#fee2e2',
    color: '#991b1b',
  },
  info: {
    backgroundColor: '#dbeafe',
    color: '#1e40af',
  },
};

const sizeStyles: Record<string, React.CSSProperties> = {
  sm: {
    padding: '2px 8px',
    fontSize: '11px',
  },
  md: {
    padding: '4px 12px',
    fontSize: '12px',
  },
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  className,
}) => {
  const baseStyles: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 500,
    borderRadius: '9999px',
    whiteSpace: 'nowrap',
    ...variantStyles[variant],
    ...sizeStyles[size],
  };

  return (
    <span style={baseStyles} className={className}>
      {children}
    </span>
  );
};

export default Badge;
