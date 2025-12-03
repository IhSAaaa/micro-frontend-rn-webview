/**
 * React Native Shell App
 * Main entry point with navigation setup
 */

import React from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  useColorScheme,
} from 'react-native';
import { APP_REGISTRY, getAppsByCategory } from './src/core';
import type { AppConfig, AppCategory } from './src/types';

/**
 * App Grid Item Component
 */
interface AppItemProps {
  app: AppConfig;
  onPress: (app: AppConfig) => void;
}

const AppItem: React.FC<AppItemProps> = ({ app, onPress }) => (
  <TouchableOpacity
    style={[styles.appItem, { backgroundColor: app.color + '15' }]}
    onPress={() => onPress(app)}
    activeOpacity={0.7}
  >
    <View style={[styles.appIconContainer, { backgroundColor: app.color }]}>
      <Text style={styles.appIcon}>{app.name.charAt(0)}</Text>
    </View>
    <Text style={styles.appName} numberOfLines={1}>
      {app.name}
    </Text>
    <Text style={styles.appDescription} numberOfLines={2}>
      {app.description}
    </Text>
  </TouchableOpacity>
);

/**
 * Category Section Component
 */
interface CategorySectionProps {
  category: AppCategory;
  title: string;
  onAppPress: (app: AppConfig) => void;
}

const CategorySection: React.FC<CategorySectionProps> = ({ category, title, onAppPress }) => {
  const apps = getAppsByCategory(category);
  if (apps.length === 0) return null;

  return (
    <View style={styles.categorySection}>
      <Text style={styles.categoryTitle}>{title}</Text>
      <View style={styles.appGrid}>
        {apps.map((app) => (
          <AppItem key={app.id} app={app} onPress={onAppPress} />
        ))}
      </View>
    </View>
  );
};

/**
 * Main App Component
 */
const App: React.FC = () => {
  const isDarkMode = useColorScheme() === 'dark';
  const [selectedApp, setSelectedApp] = React.useState<AppConfig | null>(null);

  const handleAppPress = (app: AppConfig) => {
    setSelectedApp(app);
    console.log(`Opening app: ${app.id}`);
    // In a real implementation, this would navigate to the WebView screen
  };

  const handleBack = () => {
    setSelectedApp(null);
  };

  // If an app is selected, show the WebView container (simplified view for this example)
  if (selectedApp) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{selectedApp.name}</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View style={[styles.webViewContainer, { backgroundColor: selectedApp.color + '10' }]}>
          <View style={styles.webViewPlaceholder}>
            <Text style={[styles.webViewPlaceholderText, { color: selectedApp.color }]}>
              WebView for {selectedApp.name}
            </Text>
            <Text style={styles.webViewUrl}>{selectedApp.url}</Text>
            <Text style={styles.webViewNote}>
              In production, this would load the React app via WebView with bridge communication
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // Show the app launcher grid
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Micro-Frontend Shell</Text>
          <Text style={styles.subtitle}>
            {APP_REGISTRY.length} apps available
          </Text>
        </View>

        <CategorySection
          category="analytics"
          title="📊 Analytics & Dashboard"
          onAppPress={handleAppPress}
        />
        <CategorySection
          category="operations"
          title="⚙️ Operations"
          onAppPress={handleAppPress}
        />
        <CategorySection
          category="sales"
          title="💰 Sales & Marketing"
          onAppPress={handleAppPress}
        />
        <CategorySection
          category="finance"
          title="💵 Finance"
          onAppPress={handleAppPress}
        />
        <CategorySection
          category="hr"
          title="👥 Human Resources"
          onAppPress={handleAppPress}
        />
        <CategorySection
          category="settings"
          title="⚙️ Settings"
          onAppPress={handleAppPress}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  categorySection: {
    marginBottom: 24,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginHorizontal: 20,
    marginBottom: 12,
  },
  appGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
  },
  appItem: {
    width: '46%',
    marginHorizontal: '2%',
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  appIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  appIcon: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ffffff',
  },
  appName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  appDescription: {
    fontSize: 12,
    color: '#6b7280',
    lineHeight: 16,
  },
  // WebView screen styles
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 16,
    color: '#3b82f6',
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  headerSpacer: {
    width: 60,
  },
  webViewContainer: {
    flex: 1,
    margin: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  webViewPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  webViewPlaceholderText: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  webViewUrl: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 16,
  },
  webViewNote: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'center',
    lineHeight: 18,
  },
});

export default App;
