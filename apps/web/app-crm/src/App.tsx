/**
 * CRM App - Customer Relationship Management
 * Sample micro-frontend app with bridge integration
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useStateSync, useAuth, useNavigation } from '@micro-frontend/bridge-sdk';
import type { AppState } from '@micro-frontend/bridge-sdk';

// Inline styles for the app
const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f3f4f6',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  header: {
    backgroundColor: '#10b981',
    color: '#ffffff',
    padding: '16px 20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: '20px',
    fontWeight: 700,
    margin: 0,
  },
  headerSubtitle: {
    fontSize: '12px',
    opacity: 0.9,
    marginTop: '2px',
  },
  nav: {
    display: 'flex',
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e5e7eb',
    overflow: 'auto',
  },
  navItem: {
    padding: '12px 20px',
    fontSize: '14px',
    fontWeight: 500,
    color: '#6b7280',
    border: 'none',
    background: 'none',
    cursor: 'pointer',
    whiteSpace: 'nowrap' as const,
    borderBottom: '2px solid transparent',
  },
  navItemActive: {
    color: '#10b981',
    borderBottom: '2px solid #10b981',
  },
  main: {
    padding: '20px',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '20px',
    marginBottom: '16px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  cardTitle: {
    fontSize: '18px',
    fontWeight: 600,
    color: '#111827',
    marginBottom: '16px',
  },
  formGroup: {
    marginBottom: '16px',
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: 500,
    color: '#374151',
    marginBottom: '6px',
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    fontSize: '14px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    outline: 'none',
  },
  textarea: {
    width: '100%',
    padding: '10px 12px',
    fontSize: '14px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    outline: 'none',
    minHeight: '80px',
    resize: 'vertical' as const,
  },
  button: {
    padding: '10px 20px',
    fontSize: '14px',
    fontWeight: 600,
    color: '#ffffff',
    backgroundColor: '#10b981',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  buttonOutline: {
    padding: '10px 20px',
    fontSize: '14px',
    fontWeight: 600,
    color: '#10b981',
    backgroundColor: 'transparent',
    border: '1px solid #10b981',
    borderRadius: '8px',
    cursor: 'pointer',
    marginLeft: '8px',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse' as const,
  },
  th: {
    padding: '12px',
    textAlign: 'left' as const,
    fontSize: '12px',
    fontWeight: 600,
    color: '#6b7280',
    textTransform: 'uppercase' as const,
    borderBottom: '1px solid #e5e7eb',
  },
  td: {
    padding: '12px',
    fontSize: '14px',
    color: '#111827',
    borderBottom: '1px solid #e5e7eb',
  },
  badge: {
    display: 'inline-block',
    padding: '2px 8px',
    fontSize: '11px',
    fontWeight: 500,
    borderRadius: '9999px',
  },
  badgeLead: { backgroundColor: '#fef3c7', color: '#92400e' },
  badgeProspect: { backgroundColor: '#dbeafe', color: '#1e40af' },
  badgeCustomer: { backgroundColor: '#d1fae5', color: '#065f46' },
  searchBox: {
    display: 'flex',
    gap: '12px',
    marginBottom: '16px',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
    marginBottom: '20px',
  },
  statCard: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  statValue: {
    fontSize: '32px',
    fontWeight: 700,
    color: '#111827',
  },
  statLabel: {
    fontSize: '14px',
    color: '#6b7280',
    marginTop: '4px',
  },
  draftIndicator: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 12px',
    fontSize: '12px',
    backgroundColor: '#fef3c7',
    color: '#92400e',
    borderRadius: '9999px',
  },
  stateInfo: {
    fontSize: '11px',
    color: '#9ca3af',
    marginTop: '8px',
  },
};

// Sample customer data
interface Customer {
  id: string;
  name: string;
  email: string;
  company: string;
  status: 'lead' | 'prospect' | 'customer';
  value: number;
  lastContact: string;
}

const sampleCustomers: Customer[] = [
  { id: '1', name: 'John Doe', email: 'john@example.com', company: 'Tech Corp', status: 'customer', value: 50000, lastContact: '2024-01-15' },
  { id: '2', name: 'Jane Smith', email: 'jane@startup.io', company: 'Startup.io', status: 'prospect', value: 25000, lastContact: '2024-01-18' },
  { id: '3', name: 'Bob Wilson', email: 'bob@enterprise.com', company: 'Enterprise Ltd', status: 'lead', value: 100000, lastContact: '2024-01-20' },
  { id: '4', name: 'Alice Brown', email: 'alice@digital.co', company: 'Digital Co', status: 'customer', value: 75000, lastContact: '2024-01-10' },
  { id: '5', name: 'Charlie Green', email: 'charlie@innovation.dev', company: 'Innovation Dev', status: 'prospect', value: 30000, lastContact: '2024-01-22' },
];

const APP_ID = 'app-crm';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('customers');
  const [customers] = useState<Customer[]>(sampleCustomers);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [stateRestored, setStateRestored] = useState(false);
  
  // Form draft state
  const [formDraft, setFormDraft] = useState({
    name: '',
    email: '',
    company: '',
    notes: '',
  });

  const { user, isAuthenticated } = useAuth();
  const { navigateToApp } = useNavigation();

  // State sync hook
  const handleStateRestored = useCallback((state: AppState | null) => {
    if (state) {
      // Restore filters
      if (state.filters?.searchQuery) {
        setSearchQuery(state.filters.searchQuery as string);
      }
      if (state.filters?.statusFilter) {
        setStatusFilter(state.filters.statusFilter as string);
      }
      // Restore UI state
      if (state.uiState?.activeTab) {
        setActiveTab(state.uiState.activeTab as string);
      }
      // Restore form drafts
      if (state.formDrafts?.newCustomer) {
        setFormDraft(state.formDrafts.newCustomer as typeof formDraft);
      }
      setStateRestored(true);
    }
  }, []);

  const { saveState } = useStateSync({
    appId: APP_ID,
    route: activeTab,
    formDrafts: { newCustomer: formDraft },
    filters: { searchQuery, statusFilter },
    uiState: { activeTab },
    autoSaveInterval: 30000, // Auto-save every 30 seconds
    onStateRestored: handleStateRestored,
  });

  // Track scroll position
  useEffect(() => {
    const handleScroll = () => {
      // Could save scroll position here for restoration
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Filter customers
  const filteredCustomers = customers.filter((customer) => {
    const matchesSearch = customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.company.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || customer.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate stats
  const stats = {
    total: customers.length,
    leads: customers.filter(c => c.status === 'lead').length,
    prospects: customers.filter(c => c.status === 'prospect').length,
    customers: customers.filter(c => c.status === 'customer').length,
    totalValue: customers.reduce((sum, c) => sum + c.value, 0),
  };

  const handleFormChange = (field: string, value: string) => {
    setFormDraft(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Submitting form:', formDraft);
    // Clear form after submission
    setFormDraft({ name: '', email: '', company: '', notes: '' });
    await saveState();
  };

  const hasDraft = formDraft.name || formDraft.email || formDraft.company || formDraft.notes;

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div>
          <h1 style={styles.headerTitle}>CRM</h1>
          <p style={styles.headerSubtitle}>Customer Relationship Management</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '14px', fontWeight: 500 }}>
            {isAuthenticated ? user?.name : 'Guest'}
          </div>
          <div style={{ fontSize: '12px', opacity: 0.8 }}>
            {isAuthenticated ? user?.email : 'Not authenticated'}
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav style={styles.nav}>
        {['customers', 'pipeline', 'add-new', 'reports'].map((tab) => (
          <button
            key={tab}
            style={{
              ...styles.navItem,
              ...(activeTab === tab ? styles.navItemActive : {}),
            }}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'customers' && '👥 Customers'}
            {tab === 'pipeline' && '📊 Pipeline'}
            {tab === 'add-new' && '➕ Add New'}
            {tab === 'reports' && '📈 Reports'}
            {tab === 'add-new' && hasDraft && (
              <span style={{ marginLeft: '6px', color: '#f59e0b' }}>●</span>
            )}
          </button>
        ))}
      </nav>

      {/* Main Content */}
      <main style={styles.main}>
        {stateRestored && (
          <div style={{ 
            padding: '8px 16px', 
            backgroundColor: '#d1fae5', 
            borderRadius: '8px', 
            marginBottom: '16px',
            fontSize: '14px',
            color: '#065f46',
          }}>
            ✓ State restored from previous session
          </div>
        )}

        {/* Stats Grid */}
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{stats.total}</div>
            <div style={styles.statLabel}>Total Contacts</div>
          </div>
          <div style={styles.statCard}>
            <div style={{ ...styles.statValue, color: '#f59e0b' }}>{stats.leads}</div>
            <div style={styles.statLabel}>Leads</div>
          </div>
          <div style={styles.statCard}>
            <div style={{ ...styles.statValue, color: '#3b82f6' }}>{stats.prospects}</div>
            <div style={styles.statLabel}>Prospects</div>
          </div>
          <div style={styles.statCard}>
            <div style={{ ...styles.statValue, color: '#10b981' }}>{stats.customers}</div>
            <div style={styles.statLabel}>Customers</div>
          </div>
        </div>

        {/* Customers Tab */}
        {activeTab === 'customers' && (
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>All Contacts</h2>
            
            {/* Search and Filter */}
            <div style={styles.searchBox}>
              <input
                type="text"
                placeholder="Search by name, email, or company..."
                style={{ ...styles.input, flex: 1 }}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <select
                style={{ ...styles.input, width: 'auto' }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="lead">Leads</option>
                <option value="prospect">Prospects</option>
                <option value="customer">Customers</option>
              </select>
            </div>

            {/* Customer Table */}
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Name</th>
                  <th style={styles.th}>Company</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Value</th>
                  <th style={styles.th}>Last Contact</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id}>
                    <td style={styles.td}>
                      <div style={{ fontWeight: 500 }}>{customer.name}</div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>{customer.email}</div>
                    </td>
                    <td style={styles.td}>{customer.company}</td>
                    <td style={styles.td}>
                      <span style={{
                        ...styles.badge,
                        ...(customer.status === 'lead' ? styles.badgeLead : 
                            customer.status === 'prospect' ? styles.badgeProspect : 
                            styles.badgeCustomer),
                      }}>
                        {customer.status}
                      </span>
                    </td>
                    <td style={styles.td}>
                      ${customer.value.toLocaleString()}
                    </td>
                    <td style={styles.td}>{customer.lastContact}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {filteredCustomers.length === 0 && (
              <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>
                No contacts found matching your criteria
              </div>
            )}

            <div style={styles.stateInfo}>
              Filters and search are automatically saved and will be restored when you return
            </div>
          </div>
        )}

        {/* Add New Tab */}
        {activeTab === 'add-new' && (
          <div style={styles.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ ...styles.cardTitle, margin: 0 }}>Add New Contact</h2>
              {hasDraft && (
                <span style={styles.draftIndicator}>
                  💾 Draft saved
                </span>
              )}
            </div>
            
            <form onSubmit={handleSubmit}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Name *</label>
                <input
                  type="text"
                  style={styles.input}
                  value={formDraft.name}
                  onChange={(e) => handleFormChange('name', e.target.value)}
                  placeholder="Enter full name"
                  required
                />
              </div>
              
              <div style={styles.formGroup}>
                <label style={styles.label}>Email *</label>
                <input
                  type="email"
                  style={styles.input}
                  value={formDraft.email}
                  onChange={(e) => handleFormChange('email', e.target.value)}
                  placeholder="Enter email address"
                  required
                />
              </div>
              
              <div style={styles.formGroup}>
                <label style={styles.label}>Company</label>
                <input
                  type="text"
                  style={styles.input}
                  value={formDraft.company}
                  onChange={(e) => handleFormChange('company', e.target.value)}
                  placeholder="Enter company name"
                />
              </div>
              
              <div style={styles.formGroup}>
                <label style={styles.label}>Notes</label>
                <textarea
                  style={styles.textarea}
                  value={formDraft.notes}
                  onChange={(e) => handleFormChange('notes', e.target.value)}
                  placeholder="Add any notes about this contact..."
                />
              </div>
              
              <div>
                <button type="submit" style={styles.button}>
                  Add Contact
                </button>
                <button
                  type="button"
                  style={styles.buttonOutline}
                  onClick={() => setFormDraft({ name: '', email: '', company: '', notes: '' })}
                >
                  Clear Draft
                </button>
              </div>
            </form>

            <div style={styles.stateInfo}>
              Form data is automatically saved as a draft and will persist even if the app is unloaded
            </div>
          </div>
        )}

        {/* Pipeline Tab */}
        {activeTab === 'pipeline' && (
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>Sales Pipeline</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
              {['lead', 'prospect', 'customer'].map((status) => (
                <div key={status} style={{ 
                  backgroundColor: '#f9fafb', 
                  borderRadius: '8px', 
                  padding: '16px',
                }}>
                  <h3 style={{ 
                    fontSize: '14px', 
                    fontWeight: 600, 
                    textTransform: 'uppercase', 
                    color: '#6b7280',
                    marginBottom: '12px',
                  }}>
                    {status}s ({customers.filter(c => c.status === status).length})
                  </h3>
                  {customers.filter(c => c.status === status).map((customer) => (
                    <div key={customer.id} style={{
                      backgroundColor: '#ffffff',
                      borderRadius: '8px',
                      padding: '12px',
                      marginBottom: '8px',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                    }}>
                      <div style={{ fontWeight: 500, fontSize: '14px' }}>{customer.name}</div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>{customer.company}</div>
                      <div style={{ fontSize: '12px', color: '#10b981', marginTop: '4px' }}>
                        ${customer.value.toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === 'reports' && (
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>Reports & Analytics</h2>
            <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📊</div>
              <p>Advanced analytics and reporting features</p>
              <p style={{ fontSize: '14px', marginTop: '8px' }}>Coming soon...</p>
            </div>
          </div>
        )}

        {/* Navigation to other apps */}
        <div style={{ ...styles.card, backgroundColor: '#f0fdf4' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '12px' }}>
            Quick Navigation
          </h3>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              style={{ ...styles.button, backgroundColor: '#8b5cf6' }}
              onClick={() => navigateToApp({ appId: 'app-hrm' })}
            >
              Open HRM →
            </button>
            <button
              style={{ ...styles.button, backgroundColor: '#f59e0b' }}
              onClick={() => navigateToApp({ appId: 'app-pos' })}
            >
              Open POS →
            </button>
          </div>
          <div style={styles.stateInfo}>
            Navigating to another app will preserve this app&apos;s state
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
