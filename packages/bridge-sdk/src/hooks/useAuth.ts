/**
 * useAuth Hook
 * React hook for authentication state management
 */

import { useState, useEffect, useCallback } from 'react';
import { authBridge } from '../modules/authBridge';
import type { AuthState, LoginCredentials, LoginResult, User } from '../types';

interface UseAuthResult {
  isAuthenticated: boolean;
  user: User | null;
  isLoading: boolean;
  error: string | null;
  login: (credentials: LoginCredentials) => Promise<LoginResult>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  hasRole: (role: string) => Promise<boolean>;
}

const initialAuthState: AuthState = {
  isAuthenticated: false,
  user: null,
  token: null,
  refreshToken: null,
  expiresAt: null,
};

export function useAuth(): UseAuthResult {
  const [authState, setAuthState] = useState<AuthState>(initialAuthState);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize auth state
  useEffect(() => {
    const initAuth = async () => {
      try {
        const state = await authBridge.getAuthState();
        setAuthState(state);
      } catch (err) {
        console.error('[useAuth] Failed to get auth state:', err);
        setError('Failed to initialize authentication');
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();

    // Subscribe to auth state changes
    const unsubscribe = authBridge.onAuthStateChange((state) => {
      setAuthState(state);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const login = useCallback(async (credentials: LoginCredentials): Promise<LoginResult> => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await authBridge.login(credentials);
      if (result.success && result.user) {
        setAuthState({
          isAuthenticated: true,
          user: result.user,
          token: result.token ?? null,
          refreshToken: result.refreshToken ?? null,
          expiresAt: result.expiresAt ?? null,
        });
      } else {
        setError(result.error ?? 'Login failed');
      }
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Login failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    try {
      await authBridge.logout();
      setAuthState(initialAuthState);
    } catch (err) {
      console.error('[useAuth] Logout failed:', err);
      setError('Logout failed');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshToken = useCallback(async (): Promise<void> => {
    try {
      const result = await authBridge.refreshToken();
      setAuthState((prev) => ({
        ...prev,
        token: result.token,
        expiresAt: result.expiresAt,
      }));
    } catch (err) {
      console.error('[useAuth] Token refresh failed:', err);
      setError('Token refresh failed');
    }
  }, []);

  const updateProfile = useCallback(async (updates: Partial<User>): Promise<void> => {
    try {
      const updatedUser = await authBridge.updateProfile(updates);
      setAuthState((prev) => ({
        ...prev,
        user: updatedUser,
      }));
    } catch (err) {
      console.error('[useAuth] Profile update failed:', err);
      setError('Profile update failed');
    }
  }, []);

  const hasRole = useCallback(async (role: string): Promise<boolean> => {
    return authBridge.hasRole(role);
  }, []);

  return {
    isAuthenticated: authState.isAuthenticated,
    user: authState.user,
    isLoading,
    error,
    login,
    logout,
    refreshToken,
    updateProfile,
    hasRole,
  };
}

export default useAuth;
