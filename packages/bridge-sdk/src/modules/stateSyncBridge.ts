/**
 * State Sync Bridge Module
 * Handles state persistence and synchronization between WebView and React Native
 * Critical for maintaining state during WebView eviction
 */

import { getBridge } from '../core/BridgeClient';
import type { AppState, LifecyclePayload } from '../types';

/**
 * State Sync Bridge API
 */
export const stateSyncBridge = {
  /**
   * Save app state to persistent storage
   */
  async saveState(appId: string, state: AppState): Promise<void> {
    const bridge = getBridge();
    return bridge.send('stateSync', 'saveState', { 
      appId, 
      state: {
        ...state,
        timestamp: Date.now(),
      }
    });
  },

  /**
   * Restore app state from persistent storage
   */
  async restoreState(appId: string): Promise<AppState | null> {
    const bridge = getBridge();
    return bridge.send<{ appId: string }, AppState | null>('stateSync', 'restoreState', { appId });
  },

  /**
   * Clear app state from storage
   */
  async clearState(appId: string): Promise<void> {
    const bridge = getBridge();
    return bridge.send('stateSync', 'clearState', { appId });
  },

  /**
   * Get all saved states (for debugging)
   */
  async getAllStates(): Promise<Record<string, AppState>> {
    const bridge = getBridge();
    return bridge.send<void, Record<string, AppState>>('stateSync', 'getAllStates', undefined as unknown as void);
  },

  /**
   * Notify native that state has been saved (after prepare_evict)
   */
  async notifyStateSaved(appId: string): Promise<void> {
    const bridge = getBridge();
    return bridge.send('stateSync', 'stateSaved', { appId });
  },

  /**
   * Subscribe to prepare evict event
   * Called by native before WebView is evicted
   * Handler should return the state to be saved
   */
  onPrepareEvict(callback: (payload: LifecyclePayload) => Promise<AppState>): () => void {
    const bridge = getBridge();
    return bridge.on<LifecyclePayload>('lifecycle', 'prepare_evict', async (payload) => {
      try {
        const state = await callback(payload);
        await stateSyncBridge.saveState(payload.appId, state);
        await stateSyncBridge.notifyStateSaved(payload.appId);
      } catch (error) {
        console.error('[StateSyncBridge] Error handling prepare_evict:', error);
      }
    });
  },

  /**
   * Subscribe to visibility change events
   */
  onVisibilityChange(callback: (isVisible: boolean) => void): () => void {
    const bridge = getBridge();
    return bridge.on<{ isVisible: boolean }>('lifecycle', 'visibility_change', (payload) => {
      callback(payload.isVisible);
    });
  },

  /**
   * Subscribe to memory warning events
   */
  onMemoryWarning(callback: () => void): () => void {
    const bridge = getBridge();
    return bridge.on('lifecycle', 'memory_warning', callback);
  },

  /**
   * Subscribe to app foreground events
   */
  onForeground(callback: () => void): () => void {
    const bridge = getBridge();
    return bridge.on('lifecycle', 'app_foreground', callback);
  },

  /**
   * Subscribe to app background events
   */
  onBackground(callback: () => void): () => void {
    const bridge = getBridge();
    return bridge.on('lifecycle', 'app_background', callback);
  },
};

export default stateSyncBridge;
