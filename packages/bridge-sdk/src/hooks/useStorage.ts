/**
 * useStorage Hook
 * React hook for persistent storage operations
 */

import { useCallback, useState } from 'react';
import { storageBridge } from '../modules/storageBridge';

interface UseStorageResult<T> {
  value: T | null;
  isLoading: boolean;
  error: string | null;
  setValue: (newValue: T) => Promise<void>;
  removeValue: () => Promise<void>;
  refresh: () => Promise<void>;
}

export function useStorage<T = unknown>(key: string, defaultValue?: T): UseStorageResult<T> {
  const [value, setValueState] = useState<T | null>(defaultValue ?? null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const stored = await storageBridge.getItem<T>(key);
      setValueState(stored ?? defaultValue ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load storage');
    } finally {
      setIsLoading(false);
    }
  }, [key, defaultValue]);

  const setValue = useCallback(
    async (newValue: T) => {
      setIsLoading(true);
      setError(null);
      try {
        await storageBridge.setItem(key, newValue);
        setValueState(newValue);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to save to storage');
      } finally {
        setIsLoading(false);
      }
    },
    [key]
  );

  const removeValue = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await storageBridge.removeItem(key);
      setValueState(defaultValue ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove from storage');
    } finally {
      setIsLoading(false);
    }
  }, [key, defaultValue]);

  return {
    value,
    isLoading,
    error,
    setValue,
    removeValue,
    refresh,
  };
}

export default useStorage;
