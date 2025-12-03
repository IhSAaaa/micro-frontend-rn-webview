/**
 * AppLayout Component
 * Common layout wrapper for micro-frontend apps
 */

import React from 'react';

export interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  sidebar?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  children,
  title,
  subtitle,
  actions,
  sidebar,
  footer,
  className,
}) => {
  const containerStyles: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    backgroundColor: '#f3f4f6',
  };

  const mainContainerStyles: React.CSSProperties = {
    display: 'flex',
    flex: 1,
  };

  const sidebarStyles: React.CSSProperties = {
    width: '250px',
    backgroundColor: '#ffffff',
    borderRight: '1px solid #e5e7eb',
    padding: '20px',
    flexShrink: 0,
  };

  const contentAreaStyles: React.CSSProperties = {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'auto',
  };

  const headerStyles: React.CSSProperties = {
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e5e7eb',
    padding: '20px 24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  };

  const headerInfoStyles: React.CSSProperties = {};

  const titleStyles: React.CSSProperties = {
    fontSize: '24px',
    fontWeight: 700,
    color: '#111827',
    margin: 0,
  };

  const subtitleStyles: React.CSSProperties = {
    fontSize: '14px',
    color: '#6b7280',
    marginTop: '4px',
  };

  const mainStyles: React.CSSProperties = {
    flex: 1,
    padding: '24px',
    overflow: 'auto',
  };

  const footerStyles: React.CSSProperties = {
    backgroundColor: '#ffffff',
    borderTop: '1px solid #e5e7eb',
    padding: '16px 24px',
    textAlign: 'center',
    color: '#6b7280',
    fontSize: '14px',
  };

  return (
    <div style={containerStyles} className={className}>
      <div style={mainContainerStyles}>
        {sidebar && <aside style={sidebarStyles}>{sidebar}</aside>}
        <div style={contentAreaStyles}>
          {(title || actions) && (
            <header style={headerStyles}>
              <div style={headerInfoStyles}>
                {title && <h1 style={titleStyles}>{title}</h1>}
                {subtitle && <p style={subtitleStyles}>{subtitle}</p>}
              </div>
              {actions && <div>{actions}</div>}
            </header>
          )}
          <main style={mainStyles}>{children}</main>
        </div>
      </div>
      {footer && <footer style={footerStyles}>{footer}</footer>}
    </div>
  );
};

export default AppLayout;
