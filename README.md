# Micro-Frontend React Native WebView

A comprehensive micro-frontend architecture for 18 ReactJS applications bridged to React Native via WebView with state persistence.

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Features](#features)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Bridge SDK](#bridge-sdk)
- [WebView Pool Manager](#webview-pool-manager)
- [State Persistence](#state-persistence)
- [Sample Apps](#sample-apps)
- [API Documentation](#api-documentation)

## 🎯 Overview

This monorepo contains a complete micro-frontend architecture that enables 18 ReactJS web applications to run seamlessly within a React Native mobile shell. The system uses WebView pooling with LRU eviction and state persistence to provide a native-like experience.

### Key Highlights

- **18 Micro-Frontend Apps**: CRM, HRM, POS, Inventory, Finance, and more
- **WebView Pool Manager**: Max 2 WebViews with LRU eviction strategy
- **State Persistence**: Automatic state save before eviction and restore on load
- **Bridge SDK**: Type-safe communication between React Native and WebView
- **Shared Packages**: Common UI Kit, utilities, and bridge SDK

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      React Native Shell App                      │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                    WebView Pool Manager                      ││
│  │  ┌───────────────┐  ┌───────────────┐                       ││
│  │  │   WebView 1   │  │   WebView 2   │  (Max 2: 1 Active +   ││
│  │  │   (Active)    │  │   (Cached)    │        1 Cached)      ││
│  │  │   app-crm     │  │   app-hrm     │                       ││
│  │  └───────┬───────┘  └───────────────┘                       ││
│  └──────────┼──────────────────────────────────────────────────┘│
│             │                                                    │
│  ┌──────────▼──────────┐                                        │
│  │   Bridge Handler    │                                        │
│  │  ┌────┬────┬────┐  │                                        │
│  │  │Auth│Nav │Dev │  │                                        │
│  │  │    │    │ice │  │                                        │
│  │  ├────┼────┼────┤  │                                        │
│  │  │Stor│State   │  │                                        │
│  │  │age │Sync    │  │                                        │
│  │  └────┴────────┘  │                                        │
│  └────────────────────┘                                        │
│             │                                                    │
│  ┌──────────▼──────────┐                                        │
│  │   State Manager     │◄────── AsyncStorage                    │
│  │   (Persistence)     │                                        │
│  └─────────────────────┘                                        │
└─────────────────────────────────────────────────────────────────┘
                              │
                    postMessage/onMessage
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      ReactJS WebView Apps                        │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                      Bridge SDK                              ││
│  │  ┌─────────────────────────────────────────────────────────┐││
│  │  │  BridgeClient (Message Queue + Retry Mechanism)         │││
│  │  └─────────────────────────────────────────────────────────┘││
│  │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────────┐││
│  │  │  auth  │ │  nav   │ │storage │ │ device │ │ stateSync  │││
│  │  │ Bridge │ │ Bridge │ │ Bridge │ │ Bridge │ │  Bridge    │││
│  │  └────────┘ └────────┘ └────────┘ └────────┘ └────────────┘││
│  │  ┌────────────────────────────────────────────────────────┐││
│  │  │    React Hooks: useAuth, useStateSync, useDevice...    │││
│  │  └────────────────────────────────────────────────────────┘││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐   │
│  │ app-crm │ │ app-hrm │ │ app-pos │ │app-inv  │ │  ...    │   │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

### State Persistence Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    State Persistence Flow                        │
└─────────────────────────────────────────────────────────────────┘

1. Normal Operation (Auto-save every 30s)
   ┌──────────┐    ┌──────────┐    ┌──────────┐
   │ WebView  │───►│ stateSync│───►│ Native   │
   │ App      │    │ Bridge   │    │ Storage  │
   └──────────┘    └──────────┘    └──────────┘

2. Before Eviction
   ┌──────────┐    ┌──────────────┐    ┌──────────┐    ┌──────────┐
   │ Pool     │───►│ prepare_evict│───►│ WebView  │───►│ Save     │
   │ Manager  │    │ event        │    │ App      │    │ State    │
   └──────────┘    └──────────────┘    └──────────┘    └──────────┘
                                              │
                                              ▼
                                       ┌──────────────┐
                                       │ stateSaved   │
                                       │ confirmation │
                                       └──────────────┘

3. On Restore (When WebView loads)
   ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
   │ WebView  │───►│ stateSync│───►│ Native   │───►│ Restore  │
   │ Load     │    │ restore  │    │ Storage  │    │ State    │
   └──────────┘    └──────────┘    └──────────┘    └──────────┘
```

## ✨ Features

### WebView Pool Manager
- **Max 2 WebViews**: 1 active + 1 cached for optimal memory usage
- **LRU Eviction**: Least Recently Used strategy for cache management
- **State Persistence**: Notifies WebView before eviction to save state
- **Memory Warning Handler**: Automatically evicts non-active WebViews

### Bridge Communication
- **Bidirectional**: Two-way communication between native and web
- **Message Queue**: Queued messages with retry mechanism
- **Type-safe**: Full TypeScript support
- **Modular**: Separate bridges for auth, navigation, storage, device, state

### State Sync
- **Auto-save**: Every 30 seconds
- **Visibility Change**: Saves when app goes to background
- **Before Eviction**: Saves state when WebView is about to be evicted
- **On Mount**: Restores state when WebView loads

### What Gets Persisted
- Current route/page
- Scroll positions per route
- Form drafts (unsaved data)
- Filters & search queries
- UI state (active tabs, expanded items)

## 📁 Project Structure

```
/
├── apps/
│   ├── mobile/                    # React Native Shell App
│   │   ├── src/
│   │   │   ├── core/
│   │   │   │   ├── WebViewPoolManager.ts
│   │   │   │   ├── StateManager.ts
│   │   │   │   ├── BridgeHandler.ts
│   │   │   │   └── AppRegistry.ts
│   │   │   └── types/
│   │   ├── App.tsx
│   │   └── package.json
│   │
│   └── web/                       # ReactJS Micro-Frontend Apps
│       ├── app-crm/              # Customer Relationship Management
│       ├── app-hrm/              # Human Resource Management
│       └── app-pos/              # Point of Sale
│
├── packages/
│   ├── bridge-sdk/               # Shared Bridge SDK
│   │   ├── src/
│   │   │   ├── core/
│   │   │   │   └── BridgeClient.ts
│   │   │   ├── modules/
│   │   │   │   ├── authBridge.ts
│   │   │   │   ├── navigationBridge.ts
│   │   │   │   ├── storageBridge.ts
│   │   │   │   ├── deviceBridge.ts
│   │   │   │   └── stateSyncBridge.ts
│   │   │   ├── hooks/
│   │   │   │   ├── useAuth.ts
│   │   │   │   ├── useStateSync.ts
│   │   │   │   └── ...
│   │   │   └── types/
│   │   └── package.json
│   │
│   ├── ui-kit/                   # Shared UI Components
│   │   ├── src/components/
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Table.tsx
│   │   │   ├── Modal.tsx
│   │   │   └── ...
│   │   └── package.json
│   │
│   └── shared-utils/             # Shared Utilities
│       ├── src/
│       │   └── index.ts
│       └── package.json
│
├── package.json
├── pnpm-workspace.yaml
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18.0.0
- pnpm >= 8.0.0
- React Native development environment (for mobile app)

### Installation

```bash
# Clone the repository
git clone https://github.com/your-repo/micro-frontend-rn-webview.git
cd micro-frontend-rn-webview

# Install dependencies
pnpm install

# Build packages
pnpm build:packages
```

### Running the Apps

```bash
# Run CRM app (port 3001)
pnpm dev:crm

# Run HRM app (port 3002)
pnpm dev:hrm

# Run POS app (port 3003)
pnpm dev:pos

# Run all web apps
pnpm build:web-apps

# Run mobile app (requires RN environment)
pnpm mobile:start
pnpm mobile:android  # or mobile:ios
```

## 📦 Bridge SDK

The Bridge SDK provides type-safe communication between React Native and WebView apps.

### Installation (in web apps)

```json
{
  "dependencies": {
    "@micro-frontend/bridge-sdk": "workspace:*"
  }
}
```

### Basic Usage

```typescript
import { 
  useAuth, 
  useStateSync, 
  useNavigation,
  authBridge,
  stateSyncBridge 
} from '@micro-frontend/bridge-sdk';

// Using hooks
const MyComponent = () => {
  const { user, isAuthenticated, login, logout } = useAuth();
  const { navigateToApp, goBack } = useNavigation();
  
  const { saveState, restoreState } = useStateSync({
    appId: 'app-crm',
    formDrafts: { myForm: formData },
    filters: { search: searchQuery },
    uiState: { activeTab },
    onStateRestored: (state) => {
      // Restore your state
    }
  });

  // Navigate to another app
  const handleNavigate = () => {
    navigateToApp({ appId: 'app-hrm', route: '/employees' });
  };

  return <div>...</div>;
};
```

### Bridge Modules

#### Auth Bridge
```typescript
import { authBridge } from '@micro-frontend/bridge-sdk';

// Get auth state
const authState = await authBridge.getAuthState();

// Login
const result = await authBridge.login({ email, password });

// Logout
await authBridge.logout();

// Listen to auth changes
authBridge.onAuthStateChange((state) => {
  console.log('Auth changed:', state);
});
```

#### State Sync Bridge
```typescript
import { stateSyncBridge } from '@micro-frontend/bridge-sdk';

// Save state
await stateSyncBridge.saveState('app-crm', {
  route: '/customers',
  formDrafts: { newCustomer: { name: 'John' } },
  filters: { status: 'active' },
  scrollPositions: { '/customers': 150 },
});

// Restore state
const state = await stateSyncBridge.restoreState('app-crm');

// Listen to prepare evict event
stateSyncBridge.onPrepareEvict(async (payload) => {
  // Return your current state to be saved
  return getCurrentState();
});
```

#### Navigation Bridge
```typescript
import { navigationBridge } from '@micro-frontend/bridge-sdk';

// Navigate to another app
await navigationBridge.navigateToApp({ 
  appId: 'app-hrm',
  route: '/employees',
  params: { departmentId: '123' },
  transition: 'push'
});

// Go back
await navigationBridge.goBack();

// Replace current app
await navigationBridge.replaceApp({ appId: 'app-pos' });
```

#### Device Bridge
```typescript
import { deviceBridge } from '@micro-frontend/bridge-sdk';

// Get device info
const info = await deviceBridge.getDeviceInfo();

// Check network state
const network = await deviceBridge.getNetworkState();

// Show toast
await deviceBridge.showToast('Hello!', 'short');

// Request permission
const { granted } = await deviceBridge.requestPermission('camera');
```

## 🔄 WebView Pool Manager

The WebView Pool Manager maintains a pool of WebViews with a maximum size of 2 (1 active + 1 cached).

### How It Works

```typescript
class WebViewPoolManager {
  private readonly MAX_POOL_SIZE = 2;
  
  // Get or create WebView for an app
  async getWebView(appId: string): Promise<PooledWebView>;
  
  // LRU eviction when pool is full
  private async evictLeastRecentlyUsed(): Promise<void>;
  
  // Notify WebView before eviction to save state
  private async notifyPrepareEvict(webView: PooledWebView): Promise<void>;
  
  // Handle system memory warning
  handleMemoryWarning(): void;
  
  // Check if app is in cache
  isInCache(appId: string): boolean;
}
```

### Eviction Strategy

1. When a new app needs to be loaded and pool is full:
   - Find the least recently used WebView (not currently active)
   - Send `prepare_evict` event to the WebView
   - Wait for state to be saved
   - Remove WebView from pool
   - Create new WebView for requested app

## 💾 State Persistence

### useStateSync Hook

```typescript
const useStateSync = (options: {
  appId: string;
  route?: string;
  formDrafts?: Record<string, unknown>;
  filters?: Record<string, unknown>;
  uiState?: Record<string, unknown>;
  autoSaveInterval?: number; // default: 30000ms
  onStateRestored?: (state: AppState | null) => void;
}) => {
  return {
    saveState: () => Promise<void>;
    restoreState: () => Promise<AppState | null>;
    clearState: () => Promise<void>;
    saveScrollPosition: (route: string, position: number) => void;
    getScrollPosition: (route: string) => number | null;
  };
};
```

### State Structure

```typescript
interface AppState {
  route?: string;                           // Current route
  scrollPositions?: Record<string, number>; // Scroll per route
  formDrafts?: Record<string, unknown>;     // Unsaved form data
  filters?: Record<string, unknown>;        // Active filters
  uiState?: Record<string, unknown>;        // UI preferences
  timestamp?: number;                       // When saved
}
```

## 📱 Sample Apps

### CRM App (app-crm)
- Customer management with search and filters
- Pipeline view for leads/prospects/customers
- Add new contact form with draft saving
- State persistence for filters and form drafts

### HRM App (app-hrm)
- Employee directory with department filters
- Leave request form with draft saving
- Attendance and payroll sections
- Expandable employee cards

### POS App (app-pos)
- Product catalog with categories
- Shopping cart with quantity management
- Order checkout flow
- Cart persistence across sessions

## 📚 API Documentation

### Bridge Message Protocol

```typescript
interface BridgeMessage<T = unknown> {
  id: string;                    // Unique message ID
  type: 'request' | 'response' | 'event';
  module: BridgeModule;          // auth, navigation, storage, device, stateSync
  action: string;                // Method name
  payload: T;                    // Request/response data
  timestamp: number;             // Unix timestamp
  version: string;               // Protocol version
}
```

### Lifecycle Events

| Event | Description | When |
|-------|-------------|------|
| `app_foreground` | App came to foreground | Resume from background |
| `app_background` | App went to background | User switches away |
| `prepare_evict` | WebView about to be evicted | Before LRU eviction |
| `evicted` | WebView was evicted | After eviction |
| `memory_warning` | System memory low | OS memory pressure |
| `visibility_change` | WebView visibility changed | Show/hide WebView |

### App Registry

All 18 apps are registered with their configurations:

| App ID | Name | Port | Category |
|--------|------|------|----------|
| app-dashboard | Dashboard | 3018 | analytics |
| app-crm | CRM | 3001 | sales |
| app-hrm | Human Resources | 3002 | hr |
| app-pos | Point of Sale | 3003 | operations |
| app-inventory | Inventory | 3004 | operations |
| app-finance | Finance | 3005 | finance |
| app-accounting | Accounting | 3006 | finance |
| app-procurement | Procurement | 3007 | operations |
| app-sales | Sales | 3008 | sales |
| app-marketing | Marketing | 3009 | sales |
| app-analytics | Analytics | 3010 | analytics |
| app-reports | Reports | 3011 | analytics |
| app-settings | Settings | 3012 | settings |
| app-users | User Management | 3013 | settings |
| app-notifications | Notifications | 3014 | settings |
| app-calendar | Calendar | 3015 | hr |
| app-tasks | Tasks | 3016 | operations |
| app-documents | Documents | 3017 | operations |

## 🛠️ Technical Stack

- **Mobile Shell**: React Native 0.73+, React Navigation 6
- **Web Apps**: React 18, TypeScript, Vite
- **Monorepo**: pnpm workspaces
- **Storage**: AsyncStorage (React Native)
- **Communication**: postMessage/onMessage bridge

## 📄 License

MIT