/**
 * State Manager
 * Manages app state persistence using AsyncStorage
 */

import type { AppState } from '../types';

// Mock AsyncStorage for the shell app (would use @react-native-async-storage/async-storage in real app)
const AsyncStorage = {
  getItem: async (key: string): Promise<string | null> => {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(key);
    }
    return null;
  },
  setItem: async (key: string, value: string): Promise<void> => {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, value);
    }
  },
  removeItem: async (key: string): Promise<void> => {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(key);
    }
  },
  getAllKeys: async (): Promise<string[]> => {
    if (typeof localStorage !== 'undefined') {
      return Object.keys(localStorage);
    }
    return [];
  },
};

/**
 * Storage key prefix for app states
 */
const STATE_KEY_PREFIX = '@mf:state:';

/**
 * State Manager
 * Handles persistence of app states for restoration after eviction
 */
class StateManager {
  private static instance: StateManager | null = null;
  
  /** In-memory cache of states */
  private stateCache: Map<string, AppState> = new Map();

  private constructor() {}

  /**
   * Get singleton instance
   */
  static getInstance(): StateManager {
    if (!StateManager.instance) {
      StateManager.instance = new StateManager();
    }
    return StateManager.instance;
  }

  /**
   * Save app state
   */
  async saveState(appId: string, state: AppState): Promise<void> {
    const stateWithTimestamp: AppState = {
      ...state,
      timestamp: Date.now(),
    };

    // Update cache
    this.stateCache.set(appId, stateWithTimestamp);

    // Persist to storage
    try {
      const key = `${STATE_KEY_PREFIX}${appId}`;
      await AsyncStorage.setItem(key, JSON.stringify(stateWithTimestamp));
      console.log(`[StateManager] State saved for ${appId}`);
    } catch (error) {
      console.error(`[StateManager] Failed to save state for ${appId}:`, error);
    }
  }

  /**
   * Restore app state
   */
  async restoreState(appId: string): Promise<AppState | null> {
    // Check cache first
    if (this.stateCache.has(appId)) {
      console.log(`[StateManager] State restored from cache for ${appId}`);
      return this.stateCache.get(appId)!;
    }

    // Try to load from storage
    try {
      const key = `${STATE_KEY_PREFIX}${appId}`;
      const stored = await AsyncStorage.getItem(key);
      if (stored) {
        const state = JSON.parse(stored) as AppState;
        this.stateCache.set(appId, state);
        console.log(`[StateManager] State restored from storage for ${appId}`);
        return state;
      }
    } catch (error) {
      console.error(`[StateManager] Failed to restore state for ${appId}:`, error);
    }

    return null;
  }

  /**
   * Get state from cache only (synchronous)
   */
  getState(appId: string): AppState | null {
    return this.stateCache.get(appId) ?? null;
  }

  /**
   * Update state in cache
   */
  updateState(appId: string, partialState: Partial<AppState>): void {
    const current = this.stateCache.get(appId) ?? {};
    this.stateCache.set(appId, {
      ...current,
      ...partialState,
      timestamp: Date.now(),
    });
  }

  /**
   * Clear app state
   */
  async clearState(appId: string): Promise<void> {
    this.stateCache.delete(appId);
    
    try {
      const key = `${STATE_KEY_PREFIX}${appId}`;
      await AsyncStorage.removeItem(key);
      console.log(`[StateManager] State cleared for ${appId}`);
    } catch (error) {
      console.error(`[StateManager] Failed to clear state for ${appId}:`, error);
    }
  }

  /**
   * Get all saved states
   */
  async getAllStates(): Promise<Record<string, AppState>> {
    const states: Record<string, AppState> = {};
    
    try {
      const keys = await AsyncStorage.getAllKeys();
      const stateKeys = keys.filter((key: string) => key.startsWith(STATE_KEY_PREFIX));
      
      for (const key of stateKeys) {
        const appId = key.replace(STATE_KEY_PREFIX, '');
        const stored = await AsyncStorage.getItem(key);
        if (stored) {
          states[appId] = JSON.parse(stored);
        }
      }
    } catch (error) {
      console.error('[StateManager] Failed to get all states:', error);
    }

    return states;
  }

  /**
   * Clear all states
   */
  async clearAllStates(): Promise<void> {
    this.stateCache.clear();
    
    try {
      const keys = await AsyncStorage.getAllKeys();
      const stateKeys = keys.filter((key: string) => key.startsWith(STATE_KEY_PREFIX));
      
      for (const key of stateKeys) {
        await AsyncStorage.removeItem(key);
      }
      console.log('[StateManager] All states cleared');
    } catch (error) {
      console.error('[StateManager] Failed to clear all states:', error);
    }
  }

  /**
   * Check if state exists for an app
   */
  hasState(appId: string): boolean {
    return this.stateCache.has(appId);
  }

  /**
   * Get state age in milliseconds
   */
  getStateAge(appId: string): number | null {
    const state = this.stateCache.get(appId);
    if (state?.timestamp) {
      return Date.now() - state.timestamp;
    }
    return null;
  }
}

export { StateManager };
export const getStateManager = StateManager.getInstance;
