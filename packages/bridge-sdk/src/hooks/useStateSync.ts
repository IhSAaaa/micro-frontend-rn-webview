/**
 * useStateSync Hook
 * React hook for automatic state persistence and restoration
 * Critical for maintaining state during WebView eviction
 */

import { useEffect, useCallback, useRef } from 'react';
import { stateSyncBridge } from '../modules/stateSyncBridge';
import type { AppState } from '../types';

interface UseStateSyncOptions {
  /**
   * Unique identifier for the app
   */
  appId: string;

  /**
   * Current route/page state
   */
  route?: string;

  /**
   * Form draft data (unsaved form values)
   */
  formDrafts?: Record<string, unknown>;

  /**
   * Active filters and search queries
   */
  filters?: Record<string, unknown>;

  /**
   * UI state (active tabs, expanded items, etc.)
   */
  uiState?: Record<string, unknown>;

  /**
   * Auto-save interval in milliseconds (default: 30000 = 30 seconds)
   */
  autoSaveInterval?: number;

  /**
   * Callback when state is restored
   */
  onStateRestored?: (state: AppState | null) => void;
}

interface UseStateSyncResult {
  /**
   * Manually save current state
   */
  saveState: () => Promise<void>;

  /**
   * Manually restore saved state
   */
  restoreState: () => Promise<AppState | null>;

  /**
   * Clear saved state
   */
  clearState: () => Promise<void>;

  /**
   * Save scroll position for a specific route
   */
  saveScrollPosition: (route: string, position: number) => void;

  /**
   * Get scroll position for a specific route
   */
  getScrollPosition: (route: string) => number | null;
}

export function useStateSync(options: UseStateSyncOptions): UseStateSyncResult {
  const {
    appId,
    route,
    formDrafts,
    filters,
    uiState,
    autoSaveInterval = 30000,
    onStateRestored,
  } = options;

  // Track scroll positions internally
  const scrollPositionsRef = useRef<Record<string, number>>({});
  const lastSavedStateRef = useRef<string>('');
  const isInitializedRef = useRef(false);

  /**
   * Get current state object
   */
  const getCurrentState = useCallback((): AppState => {
    return {
      route,
      scrollPositions: scrollPositionsRef.current,
      formDrafts,
      filters,
      uiState,
      timestamp: Date.now(),
    };
  }, [route, formDrafts, filters, uiState]);

  /**
   * Save current state
   */
  const saveState = useCallback(async (): Promise<void> => {
    const state = getCurrentState();
    const stateString = JSON.stringify(state);

    // Only save if state has changed
    if (stateString !== lastSavedStateRef.current) {
      await stateSyncBridge.saveState(appId, state);
      lastSavedStateRef.current = stateString;
      console.log(`[useStateSync] State saved for ${appId}`);
    }
  }, [appId, getCurrentState]);

  /**
   * Restore saved state
   */
  const restoreState = useCallback(async (): Promise<AppState | null> => {
    try {
      const state = await stateSyncBridge.restoreState(appId);
      if (state) {
        // Restore scroll positions
        if (state.scrollPositions) {
          scrollPositionsRef.current = state.scrollPositions;
        }
        console.log(`[useStateSync] State restored for ${appId}`);
      }
      return state;
    } catch (error) {
      console.error('[useStateSync] Failed to restore state:', error);
      return null;
    }
  }, [appId]);

  /**
   * Clear saved state
   */
  const clearState = useCallback(async (): Promise<void> => {
    await stateSyncBridge.clearState(appId);
    scrollPositionsRef.current = {};
    lastSavedStateRef.current = '';
    console.log(`[useStateSync] State cleared for ${appId}`);
  }, [appId]);

  /**
   * Save scroll position for a route
   */
  const saveScrollPosition = useCallback((routeKey: string, position: number): void => {
    scrollPositionsRef.current[routeKey] = position;
  }, []);

  /**
   * Get scroll position for a route
   */
  const getScrollPosition = useCallback((routeKey: string): number | null => {
    return scrollPositionsRef.current[routeKey] ?? null;
  }, []);

  // Initialize and restore state on mount
  useEffect(() => {
    if (isInitializedRef.current) return;
    isInitializedRef.current = true;

    const init = async () => {
      const savedState = await restoreState();
      onStateRestored?.(savedState);
    };

    init();
  }, [restoreState, onStateRestored]);

  // Auto-save interval
  useEffect(() => {
    if (autoSaveInterval <= 0) return;

    const intervalId = setInterval(() => {
      saveState();
    }, autoSaveInterval);

    return () => {
      clearInterval(intervalId);
    };
  }, [saveState, autoSaveInterval]);

  // Save on visibility change (when app goes to background)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        saveState();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [saveState]);

  // Subscribe to prepare evict event
  useEffect(() => {
    const unsubscribe = stateSyncBridge.onPrepareEvict(async () => {
      console.log(`[useStateSync] Preparing for eviction: ${appId}`);
      return getCurrentState();
    });

    return () => {
      unsubscribe();
    };
  }, [appId, getCurrentState]);

  // Subscribe to visibility change from native
  useEffect(() => {
    const unsubscribe = stateSyncBridge.onVisibilityChange((isVisible) => {
      if (!isVisible) {
        saveState();
      }
    });

    return () => {
      unsubscribe();
    };
  }, [saveState]);

  // Save state on unmount
  useEffect(() => {
    return () => {
      // Synchronous save on unmount isn't possible with async bridge,
      // but visibility change handler should cover most cases
    };
  }, []);

  return {
    saveState,
    restoreState,
    clearState,
    saveScrollPosition,
    getScrollPosition,
  };
}

export default useStateSync;
