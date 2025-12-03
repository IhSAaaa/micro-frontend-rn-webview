/**
 * Types for React Native Mobile Shell App
 */

/**
 * App configuration for the registry
 */
export interface AppConfig {
  id: string;
  name: string;
  description: string;
  url: string;
  icon: string;
  color: string;
  category: AppCategory;
  enabled: boolean;
}

export type AppCategory = 
  | 'operations'
  | 'finance'
  | 'hr'
  | 'sales'
  | 'analytics'
  | 'settings';

/**
 * Pooled WebView instance
 */
export interface PooledWebView {
  appId: string;
  url: string;
  lastAccessedAt: number;
  state: WebViewState;
  isActive: boolean;
}

export type WebViewState = 'idle' | 'loading' | 'ready' | 'error';

/**
 * Bridge message from WebView
 */
export interface BridgeMessage {
  id: string;
  type: 'request' | 'response' | 'event';
  module: BridgeModule;
  action: string;
  payload: unknown;
  timestamp: number;
  version: string;
}

export type BridgeModule = 
  | 'auth'
  | 'navigation'
  | 'storage'
  | 'device'
  | 'stateSync'
  | 'lifecycle';

/**
 * Bridge response
 */
export interface BridgeResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

/**
 * App state for persistence
 */
export interface AppState {
  route?: string;
  scrollPositions?: Record<string, number>;
  formDrafts?: Record<string, unknown>;
  filters?: Record<string, unknown>;
  uiState?: Record<string, unknown>;
  timestamp?: number;
}

/**
 * Auth state
 */
export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  expiresAt: number | null;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  roles: string[];
}

/**
 * Navigation params
 */
export interface NavigationParams {
  appId: string;
  route?: string;
  params?: Record<string, unknown>;
  transition?: 'push' | 'replace' | 'modal';
}

/**
 * Device info
 */
export interface DeviceInfo {
  platform: 'ios' | 'android';
  version: string;
  model: string;
  manufacturer: string;
  isTablet: boolean;
  uniqueId: string;
  appVersion: string;
  buildNumber: string;
}

/**
 * Device capabilities
 */
export interface DeviceCapabilities {
  hasBiometrics: boolean;
  hasCamera: boolean;
  hasLocation: boolean;
  hasNotifications: boolean;
}

/**
 * Storage item
 */
export interface StorageItem<T = unknown> {
  key: string;
  value: T;
  expiresAt?: number;
}

/**
 * Lifecycle events
 */
export type LifecycleEvent = 
  | 'app_foreground'
  | 'app_background'
  | 'prepare_evict'
  | 'evicted'
  | 'memory_warning'
  | 'visibility_change';

export interface LifecyclePayload {
  event: LifecycleEvent;
  appId: string;
  timestamp: number;
  data?: unknown;
}
