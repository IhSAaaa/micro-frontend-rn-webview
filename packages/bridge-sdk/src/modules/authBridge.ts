/**
 * Auth Bridge Module
 * Handles authentication-related communication with React Native
 */

import { getBridge } from '../core/BridgeClient';
import type { AuthState, LoginCredentials, LoginResult, User } from '../types';

/**
 * Auth Bridge API
 */
export const authBridge = {
  /**
   * Get current authentication state
   */
  async getAuthState(): Promise<AuthState> {
    const bridge = getBridge();
    return bridge.send<void, AuthState>('auth', 'getState', undefined as unknown as void);
  },

  /**
   * Login with credentials
   */
  async login(credentials: LoginCredentials): Promise<LoginResult> {
    const bridge = getBridge();
    return bridge.send<LoginCredentials, LoginResult>('auth', 'login', credentials);
  },

  /**
   * Logout current user
   */
  async logout(): Promise<void> {
    const bridge = getBridge();
    return bridge.send<void, void>('auth', 'logout', undefined as unknown as void);
  },

  /**
   * Refresh authentication token
   */
  async refreshToken(): Promise<{ token: string; expiresAt: number }> {
    const bridge = getBridge();
    return bridge.send('auth', 'refreshToken', undefined);
  },

  /**
   * Get current user
   */
  async getUser(): Promise<User | null> {
    const bridge = getBridge();
    return bridge.send<void, User | null>('auth', 'getUser', undefined as unknown as void);
  },

  /**
   * Update user profile
   */
  async updateProfile(updates: Partial<User>): Promise<User> {
    const bridge = getBridge();
    return bridge.send<Partial<User>, User>('auth', 'updateProfile', updates);
  },

  /**
   * Check if user has specific role
   */
  async hasRole(role: string): Promise<boolean> {
    const bridge = getBridge();
    return bridge.send<{ role: string }, boolean>('auth', 'hasRole', { role });
  },

  /**
   * Subscribe to auth state changes
   */
  onAuthStateChange(callback: (state: AuthState) => void): () => void {
    const bridge = getBridge();
    return bridge.on<AuthState>('auth', 'stateChange', callback);
  },

  /**
   * Subscribe to logout events
   */
  onLogout(callback: () => void): () => void {
    const bridge = getBridge();
    return bridge.on('auth', 'logout', callback);
  },
};

export default authBridge;
