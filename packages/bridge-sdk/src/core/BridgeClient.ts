/**
 * Bridge Client - Core communication layer
 * Handles message queue, retry mechanism, and bidirectional communication
 */

import type {
  BridgeMessage,
  BridgeMessageType,
  BridgeModule,
  BridgeResponse,
  BridgeClientConfig,
  QueuedMessage,
  EventListener,
} from '../types';

// Extend window interface for React Native WebView bridge
declare global {
  interface Window {
    ReactNativeWebView?: {
      postMessage: (message: string) => void;
    };
  }
}

/**
 * Generate unique message ID
 */
const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
};

/**
 * Bridge Client singleton for WebView apps
 */
class BridgeClient {
  private static instance: BridgeClient | null = null;
  
  private config: Required<BridgeClientConfig>;
  private messageQueue: Map<string, QueuedMessage> = new Map();
  private eventListeners: Map<string, Set<EventListener>> = new Map();
  private isReady: boolean = false;
  private pendingMessages: BridgeMessage[] = [];
  private debugMode: boolean;

  private constructor(config: BridgeClientConfig = {}) {
    this.config = {
      debug: config.debug ?? false,
      timeout: config.timeout ?? 10000,
      retryAttempts: config.retryAttempts ?? 3,
      retryDelay: config.retryDelay ?? 1000,
      version: config.version ?? '1.0.0',
    };
    this.debugMode = this.config.debug;
    this.setupMessageListener();
  }

  /**
   * Get singleton instance
   */
  static getInstance(config?: BridgeClientConfig): BridgeClient {
    if (!BridgeClient.instance) {
      BridgeClient.instance = new BridgeClient(config);
    }
    return BridgeClient.instance;
  }

  /**
   * Reset instance (for testing)
   */
  static resetInstance(): void {
    if (BridgeClient.instance) {
      BridgeClient.instance.destroy();
      BridgeClient.instance = null;
    }
  }

  /**
   * Setup message listener for incoming messages from React Native
   */
  private setupMessageListener(): void {
    const handleMessage = (event: MessageEvent) => {
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        this.handleIncomingMessage(data);
      } catch (error) {
        this.log('error', 'Failed to parse incoming message:', error);
      }
    };

    // Listen for messages from React Native
    window.addEventListener('message', handleMessage);
    document.addEventListener('message', handleMessage as unknown as EventListener);

    // Mark as ready
    this.isReady = true;
    this.flushPendingMessages();
  }

  /**
   * Handle incoming message from React Native
   */
  private handleIncomingMessage(message: BridgeMessage): void {
    this.log('info', 'Received message:', message);

    if (message.type === 'response') {
      // Handle response to a pending request
      const pending = this.messageQueue.get(message.id);
      if (pending) {
        this.messageQueue.delete(message.id);
        pending.resolve(message.payload);
      }
    } else if (message.type === 'event') {
      // Handle event from React Native
      this.emitEvent(message.module, message.action, message.payload);
    } else if (message.type === 'request') {
      // Handle request from React Native (e.g., prepare_evict)
      this.handleNativeRequest(message);
    }
  }

  /**
   * Handle request from React Native
   */
  private async handleNativeRequest(message: BridgeMessage): Promise<void> {
    const eventKey = `${message.module}:${message.action}`;
    const listeners = this.eventListeners.get(eventKey);
    
    if (listeners && listeners.size > 0) {
      try {
        // Collect responses from all listeners
        const responses = await Promise.all(
          Array.from(listeners).map(listener => listener(message.payload))
        );
        
        // Send response back
        this.sendResponse(message.id, { success: true, data: responses });
      } catch (error) {
        this.sendResponse(message.id, { 
          success: false, 
          error: { code: 'HANDLER_ERROR', message: String(error) }
        });
      }
    } else {
      this.sendResponse(message.id, { success: true });
    }
  }

  /**
   * Send response back to React Native
   */
  private sendResponse(requestId: string, response: BridgeResponse): void {
    const responseMessage: BridgeMessage = {
      id: requestId,
      type: 'response',
      module: 'lifecycle',
      action: 'response',
      payload: response,
      timestamp: Date.now(),
      version: this.config.version,
    };
    this.postToNative(responseMessage);
  }

  /**
   * Send message to React Native
   */
  async send<T = unknown, R = unknown>(
    module: BridgeModule,
    action: string,
    payload?: T
  ): Promise<R> {
    const message: BridgeMessage<T | undefined> = {
      id: generateId(),
      type: 'request',
      module,
      action,
      payload: payload ?? undefined,
      timestamp: Date.now(),
      version: this.config.version,
    };

    return this.sendWithRetry<R>(message);
  }

  /**
   * Send message with retry mechanism
   */
  private async sendWithRetry<R>(message: BridgeMessage): Promise<R> {
    return new Promise((resolve, reject) => {
      const queuedMessage: QueuedMessage = {
        message,
        resolve: resolve as (value: unknown) => void,
        reject,
        attempts: 0,
        maxAttempts: this.config.retryAttempts,
        timestamp: Date.now(),
      };

      this.messageQueue.set(message.id, queuedMessage);
      this.attemptSend(queuedMessage);

      // Set timeout
      setTimeout(() => {
        if (this.messageQueue.has(message.id)) {
          this.messageQueue.delete(message.id);
          reject(new Error(`Message timeout: ${message.module}/${message.action}`));
        }
      }, this.config.timeout);
    });
  }

  /**
   * Attempt to send a queued message
   */
  private attemptSend(queuedMessage: QueuedMessage): void {
    queuedMessage.attempts++;

    if (!this.isReady) {
      this.pendingMessages.push(queuedMessage.message);
      return;
    }

    this.postToNative(queuedMessage.message);

    // Schedule retry if needed
    if (queuedMessage.attempts < queuedMessage.maxAttempts) {
      setTimeout(() => {
        if (this.messageQueue.has(queuedMessage.message.id)) {
          this.log('warn', `Retrying message (attempt ${queuedMessage.attempts + 1}):`, queuedMessage.message);
          this.attemptSend(queuedMessage);
        }
      }, this.config.retryDelay * queuedMessage.attempts);
    }
  }

  /**
   * Post message to React Native
   */
  private postToNative(message: BridgeMessage): void {
    this.log('info', 'Sending message:', message);

    if (window.ReactNativeWebView?.postMessage) {
      window.ReactNativeWebView.postMessage(JSON.stringify(message));
    } else {
      // Fallback for development/testing
      this.log('warn', 'ReactNativeWebView not available, message queued');
    }
  }

  /**
   * Flush pending messages once ready
   */
  private flushPendingMessages(): void {
    while (this.pendingMessages.length > 0) {
      const message = this.pendingMessages.shift();
      if (message) {
        this.postToNative(message);
      }
    }
  }

  /**
   * Subscribe to events from React Native
   */
  on<T = unknown>(module: BridgeModule, action: string, listener: EventListener<T>): () => void {
    const eventKey = `${module}:${action}`;
    
    if (!this.eventListeners.has(eventKey)) {
      this.eventListeners.set(eventKey, new Set());
    }
    
    this.eventListeners.get(eventKey)!.add(listener as EventListener);

    // Return unsubscribe function
    return () => {
      this.eventListeners.get(eventKey)?.delete(listener as EventListener);
    };
  }

  /**
   * Emit event to listeners
   */
  private emitEvent(module: string, action: string, payload: unknown): void {
    const eventKey = `${module}:${action}`;
    const listeners = this.eventListeners.get(eventKey);
    
    if (listeners) {
      listeners.forEach(listener => {
        try {
          listener(payload);
        } catch (error) {
          this.log('error', `Error in event listener for ${eventKey}:`, error);
        }
      });
    }
  }

  /**
   * Check if running in React Native WebView
   */
  isInWebView(): boolean {
    return !!window.ReactNativeWebView;
  }

  /**
   * Logging utility
   */
  private log(level: 'info' | 'warn' | 'error', message: string, ...args: unknown[]): void {
    if (!this.debugMode) return;
    
    const prefix = `[BridgeSDK]`;
    switch (level) {
      case 'info':
        console.log(prefix, message, ...args);
        break;
      case 'warn':
        console.warn(prefix, message, ...args);
        break;
      case 'error':
        console.error(prefix, message, ...args);
        break;
    }
  }

  /**
   * Enable/disable debug mode
   */
  setDebug(enabled: boolean): void {
    this.debugMode = enabled;
  }

  /**
   * Cleanup
   */
  destroy(): void {
    this.messageQueue.clear();
    this.eventListeners.clear();
    this.pendingMessages = [];
    this.isReady = false;
  }
}

export { BridgeClient };
export const getBridge = BridgeClient.getInstance;
