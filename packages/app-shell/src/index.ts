/**
 * @micro-frontend/app-shell
 * Shared App Shell for micro-frontend web applications
 * 
 * Provides a consistent wrapper for all micro-frontend apps with:
 * - Automatic state sync initialization
 * - Auth state management
 * - Error boundaries
 * - Loading states
 */

import React, { useEffect, useState, useCallback, ErrorInfo, ReactNode } from 'react';
import { 
  getBridge, 
  useAuth, 
  useStateSync, 
  useDevice,
  stateSyncBridge,
} from '@micro-frontend/bridge-sdk';
import type { AppState } from '@micro-frontend/bridge-sdk';

/**
 * App Shell Props
 */
export interface AppShellProps {
  /** Unique app identifier */
  appId: string;
  /** App display name */
  appName: string;
  /** Child components */
  children: ReactNode;
  /** Initial route */
  initialRoute?: string;
  /** Callback when state is restored */
  onStateRestored?: (state: AppState | null) => void;
  /** Auto-save interval in ms (default: 30000) */
  autoSaveInterval?: number;
  /** Show loading indicator during init */
  showLoadingOnInit?: boolean;
  /** Custom loading component */
  loadingComponent?: ReactNode;
  /** Custom error component */
  errorComponent?: (error: Error, resetError: () => void) => ReactNode;
  /** Header content */
  header?: ReactNode;
  /** Footer content */
  footer?: ReactNode;
  /** App theme color */
  themeColor?: string;
}

/**
 * Error Boundary State
 */
interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/**
 * Error Boundary for catching React errors
 */
class ErrorBoundary extends React.Component<
  { children: ReactNode; onError?: (error: Error, errorInfo: ErrorInfo) => void; fallback?: (error: Error, reset: () => void) => ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: ReactNode; onError?: (error: Error, errorInfo: ErrorInfo) => void; fallback?: (error: Error, reset: () => void) => ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('[AppShell] Error caught:', error, errorInfo);
    this.props.onError?.(error, errorInfo);
  }

  resetError = (): void => {
    this.setState({ hasError: false, error: null });
  };

  render(): ReactNode {
    if (this.state.hasError && this.state.error) {
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.resetError);
      }
      return (
        <div style={defaultStyles.errorContainer}>
          <div style={defaultStyles.errorIcon}>⚠️</div>
          <h2 style={defaultStyles.errorTitle}>Something went wrong</h2>
          <p style={defaultStyles.errorMessage}>{this.state.error.message}</p>
          <button style={defaultStyles.errorButton} onClick={this.resetError}>
            Try Again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * Default loading component
 */
const DefaultLoading: React.FC<{ appName: string; themeColor?: string }> = ({ 
  appName, 
  themeColor = '#3b82f6' 
}) => (
  <div style={defaultStyles.loadingContainer}>
    <div 
      style={{ 
        ...defaultStyles.loadingSpinner, 
        borderTopColor: themeColor 
      }} 
    />
    <p style={defaultStyles.loadingText}>Loading {appName}...</p>
  </div>
);

/**
 * Default styles
 */
const defaultStyles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    backgroundColor: '#f9fafb',
  },
  loadingSpinner: {
    width: '40px',
    height: '40px',
    border: '3px solid #e5e7eb',
    borderTopColor: '#3b82f6',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  loadingText: {
    marginTop: '16px',
    color: '#6b7280',
    fontSize: '14px',
  },
  errorContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    padding: '40px',
    textAlign: 'center',
    backgroundColor: '#fef2f2',
  },
  errorIcon: {
    fontSize: '48px',
    marginBottom: '16px',
  },
  errorTitle: {
    fontSize: '24px',
    fontWeight: 600,
    color: '#991b1b',
    marginBottom: '8px',
  },
  errorMessage: {
    fontSize: '14px',
    color: '#6b7280',
    marginBottom: '24px',
    maxWidth: '400px',
  },
  errorButton: {
    padding: '10px 24px',
    fontSize: '14px',
    fontWeight: 600,
    color: '#ffffff',
    backgroundColor: '#ef4444',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
};

/**
 * App Shell Context
 */
interface AppShellContextValue {
  appId: string;
  appName: string;
  isInitialized: boolean;
  themeColor: string;
  saveState: () => Promise<void>;
  clearState: () => Promise<void>;
}

const AppShellContext = React.createContext<AppShellContextValue | null>(null);

/**
 * Hook to access App Shell context
 */
export const useAppShell = (): AppShellContextValue => {
  const context = React.useContext(AppShellContext);
  if (!context) {
    throw new Error('useAppShell must be used within an AppShell');
  }
  return context;
};

/**
 * App Shell Component
 * Wraps micro-frontend apps with common functionality
 */
export const AppShell: React.FC<AppShellProps> = ({
  appId,
  appName,
  children,
  initialRoute,
  onStateRestored,
  autoSaveInterval = 30000,
  showLoadingOnInit = true,
  loadingComponent,
  errorComponent,
  header,
  footer,
  themeColor = '#3b82f6',
}) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [currentRoute, setCurrentRoute] = useState(initialRoute || '/');
  const { isAuthenticated } = useAuth();
  const { networkState } = useDevice();

  // State sync hook
  const handleStateRestored = useCallback((state: AppState | null) => {
    if (state?.route) {
      setCurrentRoute(state.route);
    }
    onStateRestored?.(state);
    setIsInitialized(true);
  }, [onStateRestored]);

  const { saveState, clearState } = useStateSync({
    appId,
    route: currentRoute,
    autoSaveInterval,
    onStateRestored: handleStateRestored,
  });

  // Initialize bridge on mount
  useEffect(() => {
    const bridge = getBridge({ debug: process.env.NODE_ENV === 'development' });
    
    // Check if we're in a WebView
    if (!bridge.isInWebView()) {
      console.log('[AppShell] Not running in WebView, skipping bridge init');
      setIsInitialized(true);
      return;
    }

    // Listen for visibility changes
    const unsubscribeVisibility = stateSyncBridge.onVisibilityChange((isVisible) => {
      if (!isVisible) {
        saveState();
      }
    });

    // Listen for memory warnings
    const unsubscribeMemory = stateSyncBridge.onMemoryWarning(() => {
      console.warn('[AppShell] Memory warning received');
      saveState();
    });

    return () => {
      unsubscribeVisibility();
      unsubscribeMemory();
    };
  }, [appId, saveState]);

  // Show loading state
  if (!isInitialized && showLoadingOnInit) {
    return loadingComponent ? (
      <>{loadingComponent}</>
    ) : (
      <DefaultLoading appName={appName} themeColor={themeColor} />
    );
  }

  // Context value
  const contextValue: AppShellContextValue = {
    appId,
    appName,
    isInitialized,
    themeColor,
    saveState,
    clearState,
  };

  return (
    <AppShellContext.Provider value={contextValue}>
      <ErrorBoundary
        fallback={errorComponent}
        onError={(error) => {
          console.error(`[AppShell:${appId}] Uncaught error:`, error);
        }}
      >
        <div style={defaultStyles.container}>
          {header}
          <main style={defaultStyles.main}>
            {children}
          </main>
          {footer}
          
          {/* Connection status indicator */}
          {networkState && !networkState.isConnected && (
            <div style={{
              position: 'fixed',
              bottom: '20px',
              left: '50%',
              transform: 'translateX(-50%)',
              padding: '8px 16px',
              backgroundColor: '#fef3c7',
              color: '#92400e',
              borderRadius: '20px',
              fontSize: '13px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            }}>
              📶 You are offline
            </div>
          )}
        </div>
      </ErrorBoundary>
    </AppShellContext.Provider>
  );
};

/**
 * Higher-order component to wrap apps with AppShell
 */
export function withAppShell<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  shellProps: Omit<AppShellProps, 'children'>
): React.FC<P> {
  const WithAppShell: React.FC<P> = (props) => (
    <AppShell {...shellProps}>
      <WrappedComponent {...props} />
    </AppShell>
  );
  
  WithAppShell.displayName = `WithAppShell(${WrappedComponent.displayName || WrappedComponent.name || 'Component'})`;
  
  return WithAppShell;
}

export default AppShell;
