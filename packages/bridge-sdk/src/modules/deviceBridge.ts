/**
 * Device Bridge Module
 * Provides access to device information and capabilities
 */

import { getBridge } from '../core/BridgeClient';
import type { DeviceInfo, DeviceCapabilities } from '../types';

/**
 * Device Bridge API
 */
export const deviceBridge = {
  /**
   * Get device information
   */
  async getDeviceInfo(): Promise<DeviceInfo> {
    const bridge = getBridge();
    return bridge.send<void, DeviceInfo>('device', 'getInfo', undefined as unknown as void);
  },

  /**
   * Get device capabilities
   */
  async getCapabilities(): Promise<DeviceCapabilities> {
    const bridge = getBridge();
    return bridge.send<void, DeviceCapabilities>('device', 'getCapabilities', undefined as unknown as void);
  },

  /**
   * Check if device has biometrics
   */
  async hasBiometrics(): Promise<boolean> {
    const bridge = getBridge();
    return bridge.send<void, boolean>('device', 'hasBiometrics', undefined as unknown as void);
  },

  /**
   * Authenticate with biometrics
   */
  async authenticateWithBiometrics(reason: string): Promise<{ success: boolean; error?: string }> {
    const bridge = getBridge();
    return bridge.send('device', 'authenticateBiometrics', { reason });
  },

  /**
   * Request permission
   */
  async requestPermission(
    permission: 'camera' | 'location' | 'notifications' | 'storage'
  ): Promise<{ granted: boolean; status: string }> {
    const bridge = getBridge();
    return bridge.send('device', 'requestPermission', { permission });
  },

  /**
   * Check permission status
   */
  async checkPermission(
    permission: 'camera' | 'location' | 'notifications' | 'storage'
  ): Promise<{ status: 'granted' | 'denied' | 'undetermined' }> {
    const bridge = getBridge();
    return bridge.send('device', 'checkPermission', { permission });
  },

  /**
   * Get current location
   */
  async getCurrentLocation(): Promise<{ latitude: number; longitude: number; accuracy: number }> {
    const bridge = getBridge();
    return bridge.send<void, { latitude: number; longitude: number; accuracy: number }>(
      'device',
      'getCurrentLocation',
      undefined as unknown as void
    );
  },

  /**
   * Vibrate device
   */
  async vibrate(pattern?: number[]): Promise<void> {
    const bridge = getBridge();
    return bridge.send('device', 'vibrate', { pattern });
  },

  /**
   * Get network state
   */
  async getNetworkState(): Promise<{ isConnected: boolean; type: string }> {
    const bridge = getBridge();
    return bridge.send<void, { isConnected: boolean; type: string }>(
      'device',
      'getNetworkState',
      undefined as unknown as void
    );
  },

  /**
   * Subscribe to network state changes
   */
  onNetworkChange(callback: (state: { isConnected: boolean; type: string }) => void): () => void {
    const bridge = getBridge();
    return bridge.on('device', 'networkChange', callback);
  },

  /**
   * Open URL in external browser
   */
  async openURL(url: string): Promise<void> {
    const bridge = getBridge();
    return bridge.send('device', 'openURL', { url });
  },

  /**
   * Copy to clipboard
   */
  async copyToClipboard(text: string): Promise<void> {
    const bridge = getBridge();
    return bridge.send('device', 'copyToClipboard', { text });
  },

  /**
   * Read from clipboard
   */
  async readFromClipboard(): Promise<string> {
    const bridge = getBridge();
    return bridge.send<void, string>('device', 'readFromClipboard', undefined as unknown as void);
  },

  /**
   * Show native toast/alert
   */
  async showToast(message: string, duration?: 'short' | 'long'): Promise<void> {
    const bridge = getBridge();
    return bridge.send('device', 'showToast', { message, duration: duration ?? 'short' });
  },

  /**
   * Show native alert dialog
   */
  async showAlert(options: {
    title: string;
    message: string;
    buttons?: { text: string; style?: 'default' | 'cancel' | 'destructive' }[];
  }): Promise<number> {
    const bridge = getBridge();
    return bridge.send('device', 'showAlert', options);
  },

  /**
   * Get app badge count (iOS)
   */
  async getBadgeCount(): Promise<number> {
    const bridge = getBridge();
    return bridge.send<void, number>('device', 'getBadgeCount', undefined as unknown as void);
  },

  /**
   * Set app badge count (iOS)
   */
  async setBadgeCount(count: number): Promise<void> {
    const bridge = getBridge();
    return bridge.send('device', 'setBadgeCount', { count });
  },
};

export default deviceBridge;
