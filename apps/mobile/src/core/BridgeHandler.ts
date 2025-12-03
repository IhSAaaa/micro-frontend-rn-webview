/**
 * Bridge Handler
 * Handles messages from WebView and routes to appropriate module handlers
 */

import type { 
  BridgeMessage, 
  BridgeResponse, 
  BridgeModule,
  AuthState,
  User,
  DeviceInfo,
  DeviceCapabilities,
  AppState,
  StorageItem,
} from '../types';
import { StateManager } from './StateManager';

/**
 * Module handler type
 */
type ModuleHandler = (action: string, payload: unknown) => Promise<BridgeResponse>;

/**
 * Bridge Handler
 * Routes messages to appropriate module handlers
 */
class BridgeHandler {
  private static instance: BridgeHandler | null = null;
  
  /** Module handlers */
  private moduleHandlers: Map<BridgeModule, ModuleHandler> = new Map();
  
  /** Message callbacks for pending responses */
  private pendingResponses: Map<string, (response: BridgeResponse) => void> = new Map();
  
  /** Auth state */
  private authState: AuthState = {
    isAuthenticated: true, // Mock authenticated state
    user: {
      id: 'user-1',
      email: 'demo@example.com',
      name: 'Demo User',
      avatar: undefined,
      roles: ['admin', 'user'],
    },
    token: 'mock-token-xyz',
    refreshToken: 'mock-refresh-token',
    expiresAt: Date.now() + 3600000,
  };
  
  /** Storage */
  private storage: Map<string, unknown> = new Map();

  private constructor() {
    this.initializeHandlers();
  }

  /**
   * Get singleton instance
   */
  static getInstance(): BridgeHandler {
    if (!BridgeHandler.instance) {
      BridgeHandler.instance = new BridgeHandler();
    }
    return BridgeHandler.instance;
  }

  /**
   * Initialize module handlers
   */
  private initializeHandlers(): void {
    this.moduleHandlers.set('auth', this.handleAuth.bind(this));
    this.moduleHandlers.set('navigation', this.handleNavigation.bind(this));
    this.moduleHandlers.set('storage', this.handleStorage.bind(this));
    this.moduleHandlers.set('device', this.handleDevice.bind(this));
    this.moduleHandlers.set('stateSync', this.handleStateSync.bind(this));
    this.moduleHandlers.set('lifecycle', this.handleLifecycle.bind(this));
  }

  /**
   * Handle incoming message from WebView
   */
  async handleMessage(message: BridgeMessage): Promise<BridgeResponse> {
    console.log(`[BridgeHandler] Received message: ${message.module}/${message.action}`);

    const handler = this.moduleHandlers.get(message.module);
    if (!handler) {
      return {
        success: false,
        error: {
          code: 'UNKNOWN_MODULE',
          message: `Unknown module: ${message.module}`,
        },
      };
    }

    try {
      return await handler(message.action, message.payload);
    } catch (error) {
      console.error(`[BridgeHandler] Error handling message:`, error);
      return {
        success: false,
        error: {
          code: 'HANDLER_ERROR',
          message: error instanceof Error ? error.message : 'Unknown error',
        },
      };
    }
  }

  /**
   * Auth module handler
   */
  private async handleAuth(action: string, payload: unknown): Promise<BridgeResponse> {
    switch (action) {
      case 'getState':
        return { success: true, data: this.authState };

      case 'login': {
        const { email } = payload as { email: string; password: string };
        const user: User = {
          id: 'user-1',
          email,
          name: 'Demo User',
          roles: ['user'],
        };
        this.authState = {
          isAuthenticated: true,
          user,
          token: 'mock-token-' + Date.now(),
          refreshToken: 'mock-refresh-' + Date.now(),
          expiresAt: Date.now() + 3600000,
        };
        return { success: true, data: { success: true, user, token: this.authState.token } };
      }

      case 'logout':
        this.authState = {
          isAuthenticated: false,
          user: null,
          token: null,
          refreshToken: null,
          expiresAt: null,
        };
        return { success: true };

      case 'refreshToken':
        this.authState.token = 'mock-token-' + Date.now();
        this.authState.expiresAt = Date.now() + 3600000;
        return { 
          success: true, 
          data: { 
            token: this.authState.token, 
            expiresAt: this.authState.expiresAt 
          } 
        };

      case 'getUser':
        return { success: true, data: this.authState.user };

      case 'hasRole': {
        const { role } = payload as { role: string };
        const hasRole = this.authState.user?.roles.includes(role) ?? false;
        return { success: true, data: hasRole };
      }

      default:
        return { 
          success: false, 
          error: { code: 'UNKNOWN_ACTION', message: `Unknown auth action: ${action}` } 
        };
    }
  }

  /**
   * Navigation module handler
   */
  private async handleNavigation(action: string, payload: unknown): Promise<BridgeResponse> {
    // Navigation is primarily handled by React Native navigation
    // These are just acknowledgment responses
    switch (action) {
      case 'navigateToApp':
      case 'navigate':
      case 'goBack':
      case 'goHome':
      case 'replaceApp':
      case 'openModal':
      case 'closeModal':
        console.log(`[BridgeHandler] Navigation action: ${action}`, payload);
        return { success: true };

      case 'canGoBack':
        return { success: true, data: true };

      case 'getCurrentAppId':
        return { success: true, data: 'app-crm' }; // Would get from navigation state

      case 'getHistory':
        return { success: true, data: [] };

      default:
        return { 
          success: false, 
          error: { code: 'UNKNOWN_ACTION', message: `Unknown navigation action: ${action}` } 
        };
    }
  }

  /**
   * Storage module handler
   */
  private async handleStorage(action: string, payload: unknown): Promise<BridgeResponse> {
    switch (action) {
      case 'getItem': {
        const { key } = payload as { key: string };
        return { success: true, data: this.storage.get(key) ?? null };
      }

      case 'setItem': {
        const item = payload as StorageItem;
        this.storage.set(item.key, item.value);
        return { success: true };
      }

      case 'removeItem': {
        const { key } = payload as { key: string };
        this.storage.delete(key);
        return { success: true };
      }

      case 'clear':
        this.storage.clear();
        return { success: true };

      case 'getAllKeys':
        return { success: true, data: Array.from(this.storage.keys()) };

      case 'multiGet': {
        const { keys } = payload as { keys: string[] };
        const result: Record<string, unknown> = {};
        keys.forEach((key) => {
          result[key] = this.storage.get(key) ?? null;
        });
        return { success: true, data: result };
      }

      case 'multiSet': {
        const { items } = payload as { items: Record<string, unknown> };
        Object.entries(items).forEach(([key, value]) => {
          this.storage.set(key, value);
        });
        return { success: true };
      }

      case 'multiRemove': {
        const { keys } = payload as { keys: string[] };
        keys.forEach((key) => {
          this.storage.delete(key);
        });
        return { success: true };
      }

      default:
        return { 
          success: false, 
          error: { code: 'UNKNOWN_ACTION', message: `Unknown storage action: ${action}` } 
        };
    }
  }

  /**
   * Device module handler
   */
  private async handleDevice(action: string, _payload: unknown): Promise<BridgeResponse> {
    switch (action) {
      case 'getInfo': {
        const deviceInfo: DeviceInfo = {
          platform: 'android',
          version: '14',
          model: 'Pixel 7',
          manufacturer: 'Google',
          isTablet: false,
          uniqueId: 'device-123',
          appVersion: '1.0.0',
          buildNumber: '1',
        };
        return { success: true, data: deviceInfo };
      }

      case 'getCapabilities': {
        const capabilities: DeviceCapabilities = {
          hasBiometrics: true,
          hasCamera: true,
          hasLocation: true,
          hasNotifications: true,
        };
        return { success: true, data: capabilities };
      }

      case 'getNetworkState':
        return { success: true, data: { isConnected: true, type: 'wifi' } };

      case 'hasBiometrics':
        return { success: true, data: true };

      case 'authenticateBiometrics':
        return { success: true, data: { success: true } };

      case 'requestPermission':
        return { success: true, data: { granted: true, status: 'granted' } };

      case 'checkPermission':
        return { success: true, data: { status: 'granted' } };

      case 'getCurrentLocation':
        return { 
          success: true, 
          data: { latitude: -6.2088, longitude: 106.8456, accuracy: 10 } 
        };

      case 'vibrate':
      case 'copyToClipboard':
      case 'showToast':
      case 'openURL':
      case 'setBadgeCount':
        return { success: true };

      case 'readFromClipboard':
        return { success: true, data: '' };

      case 'getBadgeCount':
        return { success: true, data: 0 };

      default:
        return { 
          success: false, 
          error: { code: 'UNKNOWN_ACTION', message: `Unknown device action: ${action}` } 
        };
    }
  }

  /**
   * State sync module handler
   */
  private async handleStateSync(action: string, payload: unknown): Promise<BridgeResponse> {
    const stateManager = StateManager.getInstance();

    switch (action) {
      case 'saveState': {
        const { appId, state } = payload as { appId: string; state: AppState };
        await stateManager.saveState(appId, state);
        return { success: true };
      }

      case 'restoreState': {
        const { appId } = payload as { appId: string };
        const state = await stateManager.restoreState(appId);
        return { success: true, data: state };
      }

      case 'clearState': {
        const { appId } = payload as { appId: string };
        await stateManager.clearState(appId);
        return { success: true };
      }

      case 'getAllStates': {
        const states = await stateManager.getAllStates();
        return { success: true, data: states };
      }

      case 'stateSaved': {
        const { appId } = payload as { appId: string };
        console.log(`[BridgeHandler] State saved confirmed for ${appId}`);
        return { success: true };
      }

      default:
        return { 
          success: false, 
          error: { code: 'UNKNOWN_ACTION', message: `Unknown stateSync action: ${action}` } 
        };
    }
  }

  /**
   * Lifecycle module handler
   */
  private async handleLifecycle(action: string, payload: unknown): Promise<BridgeResponse> {
    console.log(`[BridgeHandler] Lifecycle action: ${action}`, payload);
    return { success: true };
  }

  /**
   * Send message to WebView (would be implemented with WebView ref)
   */
  sendToWebView(message: BridgeMessage): void {
    console.log(`[BridgeHandler] Sending to WebView:`, message);
    // This would be implemented to post message to the WebView
  }

  /**
   * Register pending response callback
   */
  registerPendingResponse(messageId: string, callback: (response: BridgeResponse) => void): void {
    this.pendingResponses.set(messageId, callback);
  }

  /**
   * Resolve pending response
   */
  resolvePendingResponse(messageId: string, response: BridgeResponse): void {
    const callback = this.pendingResponses.get(messageId);
    if (callback) {
      callback(response);
      this.pendingResponses.delete(messageId);
    }
  }
}

export { BridgeHandler };
export const getBridgeHandler = BridgeHandler.getInstance;
