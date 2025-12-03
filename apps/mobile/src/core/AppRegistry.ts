/**
 * App Registry
 * Configuration for all 18 micro-frontend apps
 */

import type { AppConfig } from '../types';

/**
 * All registered micro-frontend applications
 */
export const APP_REGISTRY: AppConfig[] = [
  {
    id: 'app-dashboard',
    name: 'Dashboard',
    description: 'Main dashboard and overview',
    url: 'http://localhost:3018',
    icon: 'dashboard',
    color: '#3b82f6',
    category: 'analytics',
    enabled: true,
  },
  {
    id: 'app-crm',
    name: 'CRM',
    description: 'Customer Relationship Management',
    url: 'http://localhost:3001',
    icon: 'people',
    color: '#10b981',
    category: 'sales',
    enabled: true,
  },
  {
    id: 'app-hrm',
    name: 'Human Resources',
    description: 'HR Management System',
    url: 'http://localhost:3002',
    icon: 'groups',
    color: '#8b5cf6',
    category: 'hr',
    enabled: true,
  },
  {
    id: 'app-pos',
    name: 'Point of Sale',
    description: 'Point of Sale System',
    url: 'http://localhost:3003',
    icon: 'storefront',
    color: '#f59e0b',
    category: 'operations',
    enabled: true,
  },
  {
    id: 'app-inventory',
    name: 'Inventory',
    description: 'Inventory Management',
    url: 'http://localhost:3004',
    icon: 'inventory',
    color: '#06b6d4',
    category: 'operations',
    enabled: true,
  },
  {
    id: 'app-finance',
    name: 'Finance',
    description: 'Financial Management',
    url: 'http://localhost:3005',
    icon: 'account_balance',
    color: '#22c55e',
    category: 'finance',
    enabled: true,
  },
  {
    id: 'app-accounting',
    name: 'Accounting',
    description: 'Accounting System',
    url: 'http://localhost:3006',
    icon: 'calculate',
    color: '#84cc16',
    category: 'finance',
    enabled: true,
  },
  {
    id: 'app-procurement',
    name: 'Procurement',
    description: 'Procurement Management',
    url: 'http://localhost:3007',
    icon: 'shopping_cart',
    color: '#14b8a6',
    category: 'operations',
    enabled: true,
  },
  {
    id: 'app-sales',
    name: 'Sales',
    description: 'Sales Management',
    url: 'http://localhost:3008',
    icon: 'trending_up',
    color: '#f97316',
    category: 'sales',
    enabled: true,
  },
  {
    id: 'app-marketing',
    name: 'Marketing',
    description: 'Marketing Automation',
    url: 'http://localhost:3009',
    icon: 'campaign',
    color: '#ec4899',
    category: 'sales',
    enabled: true,
  },
  {
    id: 'app-analytics',
    name: 'Analytics',
    description: 'Business Analytics',
    url: 'http://localhost:3010',
    icon: 'analytics',
    color: '#6366f1',
    category: 'analytics',
    enabled: true,
  },
  {
    id: 'app-reports',
    name: 'Reports',
    description: 'Reporting System',
    url: 'http://localhost:3011',
    icon: 'assessment',
    color: '#a855f7',
    category: 'analytics',
    enabled: true,
  },
  {
    id: 'app-settings',
    name: 'Settings',
    description: 'System Settings',
    url: 'http://localhost:3012',
    icon: 'settings',
    color: '#6b7280',
    category: 'settings',
    enabled: true,
  },
  {
    id: 'app-users',
    name: 'User Management',
    description: 'User & Role Management',
    url: 'http://localhost:3013',
    icon: 'admin_panel_settings',
    color: '#ef4444',
    category: 'settings',
    enabled: true,
  },
  {
    id: 'app-notifications',
    name: 'Notifications',
    description: 'Notification Center',
    url: 'http://localhost:3014',
    icon: 'notifications',
    color: '#eab308',
    category: 'settings',
    enabled: true,
  },
  {
    id: 'app-calendar',
    name: 'Calendar',
    description: 'Calendar & Scheduling',
    url: 'http://localhost:3015',
    icon: 'calendar_today',
    color: '#0ea5e9',
    category: 'hr',
    enabled: true,
  },
  {
    id: 'app-tasks',
    name: 'Tasks',
    description: 'Task Management',
    url: 'http://localhost:3016',
    icon: 'task_alt',
    color: '#d946ef',
    category: 'operations',
    enabled: true,
  },
  {
    id: 'app-documents',
    name: 'Documents',
    description: 'Document Management',
    url: 'http://localhost:3017',
    icon: 'folder',
    color: '#78716c',
    category: 'operations',
    enabled: true,
  },
];

/**
 * Get app by ID
 */
export function getAppById(appId: string): AppConfig | undefined {
  return APP_REGISTRY.find((app) => app.id === appId);
}

/**
 * Get apps by category
 */
export function getAppsByCategory(category: string): AppConfig[] {
  return APP_REGISTRY.filter((app) => app.category === category && app.enabled);
}

/**
 * Get all enabled apps
 */
export function getEnabledApps(): AppConfig[] {
  return APP_REGISTRY.filter((app) => app.enabled);
}

/**
 * Get app URL with optional route
 */
export function getAppUrl(appId: string, route?: string): string | null {
  const app = getAppById(appId);
  if (!app) return null;
  return route ? `${app.url}${route}` : app.url;
}

export default APP_REGISTRY;
