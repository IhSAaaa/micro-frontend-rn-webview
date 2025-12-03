/**
 * WebView Pool Manager
 * Manages a pool of WebViews with LRU eviction strategy
 * Max 2 WebViews: 1 active + 1 cached
 */

import type { PooledWebView, AppState } from '../types';
import { getAppById, getAppUrl } from './AppRegistry';
import { StateManager } from './StateManager';

/**
 * Callback type for pool events
 */
type PoolEventCallback = (appId: string, webView: PooledWebView | null) => void;

/**
 * WebView Pool Manager
 * Implements LRU eviction with state persistence before evict
 */
class WebViewPoolManager {
  private static instance: WebViewPoolManager | null = null;
  
  /** Maximum number of WebViews in the pool */
  private readonly MAX_POOL_SIZE = 2;
  
  /** Pool of active/cached WebViews */
  private pool: Map<string, PooledWebView> = new Map();
  
  /** Currently active WebView appId */
  private activeAppId: string | null = null;
  
  /** Access order for LRU (most recent last) */
  private accessOrder: string[] = [];
  
  /** Callbacks for pool events */
  private onEvictCallbacks: Map<string, (state: AppState) => Promise<void>> = new Map();
  
  /** Event listeners */
  private eventListeners: Map<string, Set<PoolEventCallback>> = new Map();

  private constructor() {}

  /**
   * Get singleton instance
   */
  static getInstance(): WebViewPoolManager {
    if (!WebViewPoolManager.instance) {
      WebViewPoolManager.instance = new WebViewPoolManager();
    }
    return WebViewPoolManager.instance;
  }

  /**
   * Get or create a WebView for an app
   */
  async getWebView(appId: string): Promise<PooledWebView | null> {
    const app = getAppById(appId);
    if (!app) {
      console.error(`[WebViewPool] App not found: ${appId}`);
      return null;
    }

    // Check if already in pool
    if (this.pool.has(appId)) {
      const webView = this.pool.get(appId)!;
      webView.lastAccessedAt = Date.now();
      webView.isActive = true;
      
      // Deactivate previous active
      if (this.activeAppId && this.activeAppId !== appId) {
        const prevWebView = this.pool.get(this.activeAppId);
        if (prevWebView) {
          prevWebView.isActive = false;
        }
      }
      
      this.activeAppId = appId;
      this.updateAccessOrder(appId);
      this.emit('activated', appId, webView);
      
      return webView;
    }

    // Need to create new WebView
    // First check if we need to evict
    if (this.pool.size >= this.MAX_POOL_SIZE) {
      await this.evictLeastRecentlyUsed();
    }

    // Deactivate previous active
    if (this.activeAppId) {
      const prevWebView = this.pool.get(this.activeAppId);
      if (prevWebView) {
        prevWebView.isActive = false;
      }
    }

    // Create new pooled WebView
    const url = getAppUrl(appId);
    if (!url) {
      console.error(`[WebViewPool] Could not get URL for app: ${appId}`);
      return null;
    }

    const webView: PooledWebView = {
      appId,
      url,
      lastAccessedAt: Date.now(),
      state: 'idle',
      isActive: true,
    };

    this.pool.set(appId, webView);
    this.activeAppId = appId;
    this.updateAccessOrder(appId);
    this.emit('created', appId, webView);

    return webView;
  }

  /**
   * Evict least recently used WebView
   */
  private async evictLeastRecentlyUsed(): Promise<void> {
    if (this.accessOrder.length === 0) return;

    // Find LRU that is not currently active
    let lruAppId: string | null = null;
    for (const appId of this.accessOrder) {
      if (appId !== this.activeAppId && this.pool.has(appId)) {
        lruAppId = appId;
        break;
      }
    }

    if (!lruAppId) {
      // All WebViews are active or pool is empty
      // Evict the oldest one anyway
      lruAppId = this.accessOrder[0];
    }

    if (lruAppId) {
      await this.evictWebView(lruAppId);
    }
  }

  /**
   * Evict a specific WebView
   */
  private async evictWebView(appId: string): Promise<void> {
    const webView = this.pool.get(appId);
    if (!webView) return;

    console.log(`[WebViewPool] Evicting WebView: ${appId}`);

    // Notify WebView to prepare for eviction (save state)
    await this.notifyPrepareEvict(webView);

    // Remove from pool
    this.pool.delete(appId);
    
    // Remove from access order
    this.accessOrder = this.accessOrder.filter((id) => id !== appId);
    
    // Clear active if this was active
    if (this.activeAppId === appId) {
      this.activeAppId = null;
    }

    this.emit('evicted', appId, null);
  }

  /**
   * Notify WebView to prepare for eviction (save state)
   * This gives the WebView a chance to persist its state before being evicted
   */
  private async notifyPrepareEvict(webView: PooledWebView): Promise<void> {
    console.log(`[WebViewPool] Notifying prepare_evict for: ${webView.appId}`);
    
    const callback = this.onEvictCallbacks.get(webView.appId);
    if (callback) {
      try {
        // Get state from the WebView's registered callback
        const state = await StateManager.getInstance().getState(webView.appId);
        if (state) {
          await callback(state);
        }
      } catch (error) {
        console.error(`[WebViewPool] Error in prepare_evict callback for ${webView.appId}:`, error);
      }
    }
    
    // Even if no callback, mark the state as saved
    this.emit('prepare_evict', webView.appId, webView);
  }

  /**
   * Handle memory warning from system
   */
  handleMemoryWarning(): void {
    console.warn('[WebViewPool] Memory warning received');
    
    // Evict all non-active WebViews
    for (const [appId, webView] of this.pool.entries()) {
      if (!webView.isActive) {
        this.evictWebView(appId);
      }
    }
    
    this.emit('memory_warning', '', null);
  }

  /**
   * Check if an app is currently cached
   */
  isInCache(appId: string): boolean {
    return this.pool.has(appId);
  }

  /**
   * Get the currently active app ID
   */
  getActiveAppId(): string | null {
    return this.activeAppId;
  }

  /**
   * Get all cached app IDs
   */
  getCachedAppIds(): string[] {
    return Array.from(this.pool.keys());
  }

  /**
   * Get pool status
   */
  getPoolStatus(): { size: number; maxSize: number; activeAppId: string | null; apps: string[] } {
    return {
      size: this.pool.size,
      maxSize: this.MAX_POOL_SIZE,
      activeAppId: this.activeAppId,
      apps: Array.from(this.pool.keys()),
    };
  }

  /**
   * Register evict callback for an app
   */
  registerEvictCallback(appId: string, callback: (state: AppState) => Promise<void>): void {
    this.onEvictCallbacks.set(appId, callback);
  }

  /**
   * Unregister evict callback
   */
  unregisterEvictCallback(appId: string): void {
    this.onEvictCallbacks.delete(appId);
  }

  /**
   * Update WebView state
   */
  updateWebViewState(appId: string, state: PooledWebView['state']): void {
    const webView = this.pool.get(appId);
    if (webView) {
      webView.state = state;
      this.emit('state_changed', appId, webView);
    }
  }

  /**
   * Update access order for LRU
   */
  private updateAccessOrder(appId: string): void {
    this.accessOrder = this.accessOrder.filter((id) => id !== appId);
    this.accessOrder.push(appId);
  }

  /**
   * Add event listener
   */
  on(event: string, callback: PoolEventCallback): () => void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, new Set());
    }
    this.eventListeners.get(event)!.add(callback);

    return () => {
      this.eventListeners.get(event)?.delete(callback);
    };
  }

  /**
   * Emit event
   */
  private emit(event: string, appId: string, webView: PooledWebView | null): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.forEach((callback) => callback(appId, webView));
    }
  }

  /**
   * Clear pool (for cleanup)
   */
  async clear(): Promise<void> {
    for (const appId of this.pool.keys()) {
      await this.evictWebView(appId);
    }
    this.pool.clear();
    this.accessOrder = [];
    this.activeAppId = null;
  }
}

export { WebViewPoolManager };
export const getWebViewPool = WebViewPoolManager.getInstance;
