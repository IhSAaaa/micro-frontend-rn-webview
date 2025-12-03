/**
 * Storage Bridge Module
 * Handles persistent storage through React Native AsyncStorage
 */

import { getBridge } from '../core/BridgeClient';
import type { StorageItem } from '../types';

/**
 * Storage Bridge API
 */
export const storageBridge = {
  /**
   * Get item from storage
   */
  async getItem<T = unknown>(key: string): Promise<T | null> {
    const bridge = getBridge();
    return bridge.send<{ key: string }, T | null>('storage', 'getItem', { key });
  },

  /**
   * Set item in storage
   */
  async setItem<T = unknown>(key: string, value: T, expiresAt?: number): Promise<void> {
    const bridge = getBridge();
    const item: StorageItem<T> = { key, value, expiresAt };
    return bridge.send<StorageItem<T>, void>('storage', 'setItem', item);
  },

  /**
   * Remove item from storage
   */
  async removeItem(key: string): Promise<void> {
    const bridge = getBridge();
    return bridge.send<{ key: string }, void>('storage', 'removeItem', { key });
  },

  /**
   * Clear all storage
   */
  async clear(): Promise<void> {
    const bridge = getBridge();
    return bridge.send<void, void>('storage', 'clear', undefined as unknown as void);
  },

  /**
   * Get all keys
   */
  async getAllKeys(): Promise<string[]> {
    const bridge = getBridge();
    return bridge.send<void, string[]>('storage', 'getAllKeys', undefined as unknown as void);
  },

  /**
   * Get multiple items
   */
  async multiGet<T = unknown>(keys: string[]): Promise<Record<string, T | null>> {
    const bridge = getBridge();
    return bridge.send<{ keys: string[] }, Record<string, T | null>>('storage', 'multiGet', { keys });
  },

  /**
   * Set multiple items
   */
  async multiSet<T = unknown>(items: Record<string, T>): Promise<void> {
    const bridge = getBridge();
    return bridge.send<{ items: Record<string, T> }, void>('storage', 'multiSet', { items });
  },

  /**
   * Remove multiple items
   */
  async multiRemove(keys: string[]): Promise<void> {
    const bridge = getBridge();
    return bridge.send<{ keys: string[] }, void>('storage', 'multiRemove', { keys });
  },

  /**
   * Merge item with existing value
   */
  async mergeItem<T = unknown>(key: string, value: Partial<T>): Promise<void> {
    const bridge = getBridge();
    return bridge.send<{ key: string; value: Partial<T> }, void>('storage', 'mergeItem', { key, value });
  },
};

export default storageBridge;
