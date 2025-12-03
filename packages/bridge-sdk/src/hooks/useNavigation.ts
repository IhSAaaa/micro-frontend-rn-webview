/**
 * useNavigation Hook
 * React hook for navigation between micro-frontend apps
 */

import { useCallback } from 'react';
import { navigationBridge } from '../modules/navigationBridge';
import type { NavigationParams } from '../types';

interface UseNavigationResult {
  navigateToApp: (params: NavigationParams) => Promise<void>;
  navigate: (route: string, params?: Record<string, unknown>) => Promise<void>;
  goBack: () => Promise<void>;
  goHome: () => Promise<void>;
  openModal: (params: NavigationParams) => Promise<void>;
  closeModal: () => Promise<void>;
  canGoBack: () => Promise<boolean>;
  replaceApp: (params: NavigationParams) => Promise<void>;
}

export function useNavigation(): UseNavigationResult {
  const navigateToApp = useCallback(async (params: NavigationParams): Promise<void> => {
    return navigationBridge.navigateToApp(params);
  }, []);

  const navigate = useCallback(
    async (route: string, params?: Record<string, unknown>): Promise<void> => {
      return navigationBridge.navigate(route, params);
    },
    []
  );

  const goBack = useCallback(async (): Promise<void> => {
    return navigationBridge.goBack();
  }, []);

  const goHome = useCallback(async (): Promise<void> => {
    return navigationBridge.goHome();
  }, []);

  const openModal = useCallback(async (params: NavigationParams): Promise<void> => {
    return navigationBridge.openModal(params);
  }, []);

  const closeModal = useCallback(async (): Promise<void> => {
    return navigationBridge.closeModal();
  }, []);

  const canGoBack = useCallback(async (): Promise<boolean> => {
    return navigationBridge.canGoBack();
  }, []);

  const replaceApp = useCallback(async (params: NavigationParams): Promise<void> => {
    return navigationBridge.replaceApp(params);
  }, []);

  return {
    navigateToApp,
    navigate,
    goBack,
    goHome,
    openModal,
    closeModal,
    canGoBack,
    replaceApp,
  };
}

export default useNavigation;
