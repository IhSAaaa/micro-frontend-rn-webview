/**
 * useBridge Hook
 * Generic hook for bridge communication
 */

import { useCallback, useEffect, useState } from 'react';
import { getBridge } from '../core/BridgeClient';
import type { BridgeModule, EventListener } from '../types';

interface UseBridgeResult {
  send: <T, R>(module: BridgeModule, action: string, payload: T) => Promise<R>;
  subscribe: <T>(module: BridgeModule, action: string, listener: EventListener<T>) => () => void;
  isInWebView: boolean;
}

export function useBridge(): UseBridgeResult {
  const [isInWebView, setIsInWebView] = useState(false);
  const bridge = getBridge();

  useEffect(() => {
    setIsInWebView(bridge.isInWebView());
  }, [bridge]);

  const send = useCallback(
    async <T, R>(module: BridgeModule, action: string, payload: T): Promise<R> => {
      return bridge.send<T, R>(module, action, payload);
    },
    [bridge]
  );

  const subscribe = useCallback(
    <T>(module: BridgeModule, action: string, listener: EventListener<T>): (() => void) => {
      return bridge.on<T>(module, action, listener);
    },
    [bridge]
  );

  return {
    send,
    subscribe,
    isInWebView,
  };
}

export default useBridge;
