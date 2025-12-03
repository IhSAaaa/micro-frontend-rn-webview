/**
 * @micro-frontend/shared-utils
 * Shared utilities for micro-frontend apps
 */

/**
 * Generate unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return function (this: unknown, ...args: Parameters<T>) {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      func.apply(this, args);
    }, wait);
  };
}

/**
 * Throttle function
 */
export function throttle<T extends (...args: unknown[]) => unknown>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;

  return function (this: unknown, ...args: Parameters<T>) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}

/**
 * Deep clone object
 */
export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  if (obj instanceof Date) {
    return new Date(obj.getTime()) as unknown as T;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => deepClone(item)) as unknown as T;
  }

  const cloned: Record<string, unknown> = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      cloned[key] = deepClone((obj as Record<string, unknown>)[key]);
    }
  }
  return cloned as T;
}

/**
 * Deep merge objects
 */
export function deepMerge<T extends Record<string, unknown>>(
  target: T,
  source: Partial<T>
): T {
  const output = { ...target };

  for (const key in source) {
    if (Object.prototype.hasOwnProperty.call(source, key)) {
      const sourceValue = source[key];
      const targetValue = target[key];

      if (
        sourceValue !== null &&
        typeof sourceValue === 'object' &&
        !Array.isArray(sourceValue) &&
        targetValue !== null &&
        typeof targetValue === 'object' &&
        !Array.isArray(targetValue)
      ) {
        output[key] = deepMerge(
          targetValue as Record<string, unknown>,
          sourceValue as Record<string, unknown>
        ) as T[Extract<keyof T, string>];
      } else {
        output[key] = sourceValue as T[Extract<keyof T, string>];
      }
    }
  }

  return output;
}

/**
 * Sleep/delay utility
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Retry utility
 */
export async function retry<T>(
  fn: () => Promise<T>,
  options: { maxAttempts?: number; delay?: number; backoff?: number } = {}
): Promise<T> {
  const { maxAttempts = 3, delay = 1000, backoff = 2 } = options;

  let lastError: Error | undefined;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      if (attempt < maxAttempts) {
        await sleep(delay * Math.pow(backoff, attempt - 1));
      }
    }
  }

  throw lastError;
}

/**
 * Format currency
 */
export function formatCurrency(
  amount: number,
  currency = 'IDR',
  locale = 'id-ID'
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format date
 */
export function formatDate(
  date: Date | string | number,
  options: Intl.DateTimeFormatOptions = {},
  locale = 'id-ID'
): string {
  const d = typeof date === 'object' ? date : new Date(date);
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...options,
  }).format(d);
}

/**
 * Format relative time
 */
export function formatRelativeTime(date: Date | string | number): string {
  const d = typeof date === 'object' ? date : new Date(date);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return 'Just now';
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  return formatDate(d);
}

/**
 * Storage key prefix generator
 */
export function storageKey(appId: string, key: string): string {
  return `@mf:${appId}:${key}`;
}

/**
 * Check if value is empty (null, undefined, empty string, empty array, empty object)
 */
export function isEmpty(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value).length === 0;
  return false;
}

/**
 * Pick specific keys from object
 */
export function pick<T extends Record<string, unknown>, K extends keyof T>(
  obj: T,
  keys: K[]
): Pick<T, K> {
  const result = {} as Pick<T, K>;
  for (const key of keys) {
    if (key in obj) {
      result[key] = obj[key];
    }
  }
  return result;
}

/**
 * Omit specific keys from object
 */
export function omit<T extends Record<string, unknown>, K extends keyof T>(
  obj: T,
  keys: K[]
): Omit<T, K> {
  const result = { ...obj };
  for (const key of keys) {
    delete result[key];
  }
  return result;
}

/**
 * Truncate string
 */
export function truncate(str: string, maxLength: number, suffix = '...'): string {
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength - suffix.length) + suffix;
}

/**
 * Capitalize first letter
 */
export function capitalize(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Convert to kebab-case
 */
export function kebabCase(str: string): string {
  return str
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();
}

/**
 * Convert to camelCase
 */
export function camelCase(str: string): string {
  return str
    .replace(/[-_\s]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ''))
    .replace(/^[A-Z]/, (c) => c.toLowerCase());
}

/**
 * App registry helper - list of all micro-frontend apps
 */
export const APP_REGISTRY = {
  CRM: 'app-crm',
  HRM: 'app-hrm',
  POS: 'app-pos',
  INVENTORY: 'app-inventory',
  FINANCE: 'app-finance',
  ACCOUNTING: 'app-accounting',
  PROCUREMENT: 'app-procurement',
  SALES: 'app-sales',
  MARKETING: 'app-marketing',
  ANALYTICS: 'app-analytics',
  REPORTS: 'app-reports',
  SETTINGS: 'app-settings',
  USERS: 'app-users',
  NOTIFICATIONS: 'app-notifications',
  CALENDAR: 'app-calendar',
  TASKS: 'app-tasks',
  DOCUMENTS: 'app-documents',
  DASHBOARD: 'app-dashboard',
} as const;

export type AppId = typeof APP_REGISTRY[keyof typeof APP_REGISTRY];

/**
 * Get app display name
 */
export function getAppDisplayName(appId: AppId): string {
  const names: Record<AppId, string> = {
    'app-crm': 'CRM',
    'app-hrm': 'Human Resources',
    'app-pos': 'Point of Sale',
    'app-inventory': 'Inventory',
    'app-finance': 'Finance',
    'app-accounting': 'Accounting',
    'app-procurement': 'Procurement',
    'app-sales': 'Sales',
    'app-marketing': 'Marketing',
    'app-analytics': 'Analytics',
    'app-reports': 'Reports',
    'app-settings': 'Settings',
    'app-users': 'User Management',
    'app-notifications': 'Notifications',
    'app-calendar': 'Calendar',
    'app-tasks': 'Tasks',
    'app-documents': 'Documents',
    'app-dashboard': 'Dashboard',
  };
  return names[appId] || appId;
}

/**
 * Get app URL
 */
export function getAppUrl(appId: AppId, baseUrl?: string): string {
  const base = baseUrl || process.env.REACT_APP_BASE_URL || 'http://localhost';
  const ports: Record<AppId, number> = {
    'app-crm': 3001,
    'app-hrm': 3002,
    'app-pos': 3003,
    'app-inventory': 3004,
    'app-finance': 3005,
    'app-accounting': 3006,
    'app-procurement': 3007,
    'app-sales': 3008,
    'app-marketing': 3009,
    'app-analytics': 3010,
    'app-reports': 3011,
    'app-settings': 3012,
    'app-users': 3013,
    'app-notifications': 3014,
    'app-calendar': 3015,
    'app-tasks': 3016,
    'app-documents': 3017,
    'app-dashboard': 3018,
  };
  return `${base}:${ports[appId]}`;
}
