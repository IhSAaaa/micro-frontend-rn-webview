/**
 * useDevice Hook
 * React hook for device information and capabilities
 */

import { useState, useEffect, useCallback } from 'react';
import { deviceBridge } from '../modules/deviceBridge';
import type { DeviceInfo, DeviceCapabilities } from '../types';

interface NetworkState {
  isConnected: boolean;
  type: string;
}

interface UseDeviceResult {
  deviceInfo: DeviceInfo | null;
  capabilities: DeviceCapabilities | null;
  networkState: NetworkState | null;
  isLoading: boolean;
  requestPermission: (permission: 'camera' | 'location' | 'notifications' | 'storage') => Promise<boolean>;
  authenticateWithBiometrics: (reason: string) => Promise<boolean>;
  copyToClipboard: (text: string) => Promise<void>;
  showToast: (message: string, duration?: 'short' | 'long') => Promise<void>;
  vibrate: (pattern?: number[]) => Promise<void>;
  openURL: (url: string) => Promise<void>;
}

export function useDevice(): UseDeviceResult {
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo | null>(null);
  const [capabilities, setCapabilities] = useState<DeviceCapabilities | null>(null);
  const [networkState, setNetworkState] = useState<NetworkState | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize device info
  useEffect(() => {
    const init = async () => {
      try {
        const [info, caps, network] = await Promise.all([
          deviceBridge.getDeviceInfo(),
          deviceBridge.getCapabilities(),
          deviceBridge.getNetworkState(),
        ]);
        setDeviceInfo(info);
        setCapabilities(caps);
        setNetworkState(network);
      } catch (err) {
        console.error('[useDevice] Failed to get device info:', err);
      } finally {
        setIsLoading(false);
      }
    };

    init();

    // Subscribe to network changes
    const unsubscribe = deviceBridge.onNetworkChange((state) => {
      setNetworkState(state);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const requestPermission = useCallback(
    async (permission: 'camera' | 'location' | 'notifications' | 'storage'): Promise<boolean> => {
      const result = await deviceBridge.requestPermission(permission);
      return result.granted;
    },
    []
  );

  const authenticateWithBiometrics = useCallback(async (reason: string): Promise<boolean> => {
    const result = await deviceBridge.authenticateWithBiometrics(reason);
    return result.success;
  }, []);

  const copyToClipboard = useCallback(async (text: string): Promise<void> => {
    return deviceBridge.copyToClipboard(text);
  }, []);

  const showToast = useCallback(
    async (message: string, duration?: 'short' | 'long'): Promise<void> => {
      return deviceBridge.showToast(message, duration);
    },
    []
  );

  const vibrate = useCallback(async (pattern?: number[]): Promise<void> => {
    return deviceBridge.vibrate(pattern);
  }, []);

  const openURL = useCallback(async (url: string): Promise<void> => {
    return deviceBridge.openURL(url);
  }, []);

  return {
    deviceInfo,
    capabilities,
    networkState,
    isLoading,
    requestPermission,
    authenticateWithBiometrics,
    copyToClipboard,
    showToast,
    vibrate,
    openURL,
  };
}

export default useDevice;
