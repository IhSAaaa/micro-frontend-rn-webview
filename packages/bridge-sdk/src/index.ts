/**
 * @micro-frontend/bridge-sdk
 * 
 * Core communication library for React Native - WebView micro-frontend architecture.
 * Provides type-safe bridge modules and React hooks for state persistence,
 * authentication, navigation, storage, and device capabilities.
 */

// Core
export { BridgeClient, getBridge } from './core';

// Modules
export {
  authBridge,
  navigationBridge,
  storageBridge,
  deviceBridge,
  stateSyncBridge,
} from './modules';

// Hooks
export {
  useAuth,
  useBridge,
  useDevice,
  useStateSync,
  useNavigation,
  useStorage,
} from './hooks';

// Types
export type {
  BridgeMessage,
  BridgeMessageType,
  BridgeModule,
  BridgeResponse,
  BridgeError,
  BridgeClientConfig,
  AuthState,
  User,
  LoginCredentials,
  LoginResult,
  NavigationParams,
  NavigationEvent,
  StorageItem,
  DeviceInfo,
  DeviceCapabilities,
  AppState,
  StateSyncOptions,
  LifecycleEvent,
  LifecyclePayload,
  MessageHandler,
  EventListener,
  QueuedMessage,
} from './types';
