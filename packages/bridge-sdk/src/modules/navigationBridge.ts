/**
 * Navigation Bridge Module
 * Handles navigation between apps and within apps
 */

import { getBridge } from '../core/BridgeClient';
import type { NavigationParams, NavigationEvent } from '../types';

/**
 * Navigation Bridge API
 */
export const navigationBridge = {
  /**
   * Navigate to another app
   */
  async navigateToApp(params: NavigationParams): Promise<void> {
    const bridge = getBridge();
    return bridge.send<NavigationParams, void>('navigation', 'navigateToApp', params);
  },

  /**
   * Navigate within current app (for deep linking support)
   */
  async navigate(route: string, params?: Record<string, unknown>): Promise<void> {
    const bridge = getBridge();
    return bridge.send('navigation', 'navigate', { route, params });
  },

  /**
   * Go back to previous app or screen
   */
  async goBack(): Promise<void> {
    const bridge = getBridge();
    return bridge.send<void, void>('navigation', 'goBack', undefined as unknown as void);
  },

  /**
   * Go to home/dashboard
   */
  async goHome(): Promise<void> {
    const bridge = getBridge();
    return bridge.send<void, void>('navigation', 'goHome', undefined as unknown as void);
  },

  /**
   * Get current app ID
   */
  async getCurrentAppId(): Promise<string> {
    const bridge = getBridge();
    return bridge.send<void, string>('navigation', 'getCurrentAppId', undefined as unknown as void);
  },

  /**
   * Get navigation history
   */
  async getHistory(): Promise<NavigationEvent[]> {
    const bridge = getBridge();
    return bridge.send<void, NavigationEvent[]>('navigation', 'getHistory', undefined as unknown as void);
  },

  /**
   * Check if can go back
   */
  async canGoBack(): Promise<boolean> {
    const bridge = getBridge();
    return bridge.send<void, boolean>('navigation', 'canGoBack', undefined as unknown as void);
  },

  /**
   * Replace current app (no back navigation)
   */
  async replaceApp(params: NavigationParams): Promise<void> {
    const bridge = getBridge();
    return bridge.send<NavigationParams, void>('navigation', 'replaceApp', {
      ...params,
      transition: 'replace',
    });
  },

  /**
   * Open modal app
   */
  async openModal(params: NavigationParams): Promise<void> {
    const bridge = getBridge();
    return bridge.send<NavigationParams, void>('navigation', 'openModal', {
      ...params,
      transition: 'modal',
    });
  },

  /**
   * Close current modal
   */
  async closeModal(): Promise<void> {
    const bridge = getBridge();
    return bridge.send<void, void>('navigation', 'closeModal', undefined as unknown as void);
  },

  /**
   * Subscribe to navigation events
   */
  onNavigate(callback: (event: NavigationEvent) => void): () => void {
    const bridge = getBridge();
    return bridge.on<NavigationEvent>('navigation', 'navigate', callback);
  },

  /**
   * Subscribe to back button press
   */
  onBackPress(callback: () => boolean): () => void {
    const bridge = getBridge();
    return bridge.on('navigation', 'backPress', callback);
  },
};

export default navigationBridge;
