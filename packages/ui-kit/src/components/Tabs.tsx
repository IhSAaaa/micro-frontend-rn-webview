/**
 * Tabs Component
 */

import React from 'react';

export interface Tab {
  key: string;
  label: string;
  content: React.ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  tabs: Tab[];
  activeKey: string;
  onChange: (key: string) => void;
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeKey,
  onChange,
  className,
}) => {
  const containerStyles: React.CSSProperties = {
    width: '100%',
  };

  const tabListStyles: React.CSSProperties = {
    display: 'flex',
    borderBottom: '1px solid #e5e7eb',
    gap: '4px',
  };

  const getTabStyles = (tab: Tab): React.CSSProperties => ({
    padding: '12px 20px',
    fontSize: '14px',
    fontWeight: 500,
    cursor: tab.disabled ? 'not-allowed' : 'pointer',
    border: 'none',
    background: 'none',
    color: tab.key === activeKey ? '#3b82f6' : tab.disabled ? '#9ca3af' : '#6b7280',
    borderBottom: tab.key === activeKey ? '2px solid #3b82f6' : '2px solid transparent',
    marginBottom: '-1px',
    transition: 'all 0.2s ease',
    opacity: tab.disabled ? 0.5 : 1,
  });

  const contentStyles: React.CSSProperties = {
    padding: '20px 0',
  };

  const activeTab = tabs.find((tab) => tab.key === activeKey);

  return (
    <div style={containerStyles} className={className}>
      <div style={tabListStyles} role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            role="tab"
            aria-selected={tab.key === activeKey}
            aria-disabled={tab.disabled}
            style={getTabStyles(tab)}
            onClick={() => !tab.disabled && onChange(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div style={contentStyles} role="tabpanel">
        {activeTab?.content}
      </div>
    </div>
  );
};

export default Tabs;
