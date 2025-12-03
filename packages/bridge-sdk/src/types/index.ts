/**
 * Bridge SDK Types
 * Message protocol and type definitions for React Native - WebView communication
 */

/**
 * Bridge message type
 */
export type BridgeMessageType = 'request' | 'response' | 'event';

/**
 * Bridge message module types
 */
export type BridgeModule = 'auth' | 'navigation' | 'storage' | 'device' | 'stateSync' | 'lifecycle';

/**
 * Core bridge message interface
 */
export interface BridgeMessage<T = unknown> {
  id: string;
  type: BridgeMessageType;
  module: BridgeModule;
  action: string;
  payload: T;
  timestamp: number;
  version: string;
}

/**
 * Response wrapper
 */
export interface BridgeResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: BridgeError;
}

/**
 * Error structure
 */
export interface BridgeError {
  code: string;
  message: string;
  details?: unknown;
}

/**
 * Auth module types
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

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResult {
  success: boolean;
  user?: User;
  token?: string;
  refreshToken?: string;
  expiresAt?: number;
  error?: string;
}

/**
 * Navigation module types
 */
export interface NavigationParams {
  appId: string;
  route?: string;
  params?: Record<string, unknown>;
  transition?: 'push' | 'replace' | 'modal';
}

export interface NavigationEvent {
  from: string;
  to: string;
  params?: Record<string, unknown>;
}

/**
 * Storage module types
 */
export interface StorageItem<T = unknown> {
  key: string;
  value: T;
  expiresAt?: number;
}

/**
 * Device module types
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

export interface DeviceCapabilities {
  hasBiometrics: boolean;
  hasCamera: boolean;
  hasLocation: boolean;
  hasNotifications: boolean;
}

/**
 * State Sync module types
 */
export interface AppState {
  route?: string;
  scrollPositions?: Record<string, number>;
  formDrafts?: Record<string, unknown>;
  filters?: Record<string, unknown>;
  uiState?: Record<string, unknown>;
  timestamp?: number;
}

export interface StateSyncOptions {
  appId: string;
  autoSaveInterval?: number;
  onStateRestored?: (state: AppState | null) => void;
  onPrepareEvict?: () => Promise<AppState>;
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

/**
 * Message handler callback
 */
export type MessageHandler<T = unknown, R = unknown> = (
  message: BridgeMessage<T>
) => Promise<R> | R;

/**
 * Event listener callback
 */
export type EventListener<T = unknown> = (payload: T) => void;

/**
 * Bridge client configuration
 */
export interface BridgeClientConfig {
  debug?: boolean;
  timeout?: number;
  retryAttempts?: number;
  retryDelay?: number;
  version?: string;
}

/**
 * Queued message for retry mechanism
 */
export interface QueuedMessage {
  message: BridgeMessage;
  resolve: (value: unknown) => void;
  reject: (reason?: unknown) => void;
  attempts: number;
  maxAttempts: number;
  timestamp: number;
}
