/**
 * Card Component
 */

import React from 'react';

export interface CardProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  footer?: React.ReactNode;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  shadow?: 'none' | 'sm' | 'md' | 'lg';
  className?: string;
  onClick?: () => void;
}

const paddingSizes: Record<string, string> = {
  none: '0',
  sm: '12px',
  md: '20px',
  lg: '28px',
};

const shadowSizes: Record<string, string> = {
  none: 'none',
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
};

export const Card: React.FC<CardProps> = ({
  children,
  title,
  subtitle,
  footer,
  padding = 'md',
  shadow = 'md',
  className,
  onClick,
}) => {
  const containerStyles: React.CSSProperties = {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #e5e7eb',
    boxShadow: shadowSizes[shadow],
    overflow: 'hidden',
    cursor: onClick ? 'pointer' : 'default',
    transition: 'box-shadow 0.2s ease',
  };

  const headerStyles: React.CSSProperties = {
    padding: '16px 20px',
    borderBottom: '1px solid #e5e7eb',
  };

  const titleStyles: React.CSSProperties = {
    fontSize: '18px',
    fontWeight: 600,
    color: '#111827',
    margin: 0,
  };

  const subtitleStyles: React.CSSProperties = {
    fontSize: '14px',
    color: '#6b7280',
    marginTop: '4px',
  };

  const contentStyles: React.CSSProperties = {
    padding: paddingSizes[padding],
  };

  const footerStyles: React.CSSProperties = {
    padding: '12px 20px',
    borderTop: '1px solid #e5e7eb',
    backgroundColor: '#f9fafb',
  };

  return (
    <div style={containerStyles} className={className} onClick={onClick}>
      {(title || subtitle) && (
        <div style={headerStyles}>
          {title && <h3 style={titleStyles}>{title}</h3>}
          {subtitle && <p style={subtitleStyles}>{subtitle}</p>}
        </div>
      )}
      <div style={contentStyles}>{children}</div>
      {footer && <div style={footerStyles}>{footer}</div>}
    </div>
  );
};

export default Card;
