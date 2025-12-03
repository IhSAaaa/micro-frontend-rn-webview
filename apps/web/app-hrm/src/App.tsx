/**
 * HRM App - Human Resource Management
 * Sample micro-frontend app with bridge integration
 */

import React, { useState, useCallback } from 'react';
import { useStateSync, useAuth, useNavigation } from '@micro-frontend/bridge-sdk';
import type { AppState } from '@micro-frontend/bridge-sdk';

// Inline styles
const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f3f4f6',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  header: {
    backgroundColor: '#8b5cf6',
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
    color: '#8b5cf6',
    borderBottom: '2px solid #8b5cf6',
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
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '16px',
    marginBottom: '20px',
  },
  statCard: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    textAlign: 'center' as const,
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
  employeeCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '16px',
    backgroundColor: '#f9fafb',
    borderRadius: '8px',
    marginBottom: '12px',
  },
  avatar: {
    width: '48px',
    height: '48px',
    borderRadius: '50%',
    backgroundColor: '#8b5cf6',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#ffffff',
    fontWeight: 700,
    fontSize: '18px',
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
  select: {
    width: '100%',
    padding: '10px 12px',
    fontSize: '14px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    outline: 'none',
    backgroundColor: '#ffffff',
  },
  button: {
    padding: '10px 20px',
    fontSize: '14px',
    fontWeight: 600,
    color: '#ffffff',
    backgroundColor: '#8b5cf6',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  badge: {
    display: 'inline-block',
    padding: '4px 10px',
    fontSize: '12px',
    fontWeight: 500,
    borderRadius: '9999px',
  },
  searchBox: {
    display: 'flex',
    gap: '12px',
    marginBottom: '16px',
  },
  stateInfo: {
    fontSize: '11px',
    color: '#9ca3af',
    marginTop: '8px',
  },
};

// Sample employee data
interface Employee {
  id: string;
  name: string;
  email: string;
  department: string;
  position: string;
  status: 'active' | 'on-leave' | 'remote';
  joinDate: string;
}

const sampleEmployees: Employee[] = [
  { id: '1', name: 'Sarah Johnson', email: 'sarah@company.com', department: 'Engineering', position: 'Senior Developer', status: 'active', joinDate: '2022-03-15' },
  { id: '2', name: 'Michael Chen', email: 'michael@company.com', department: 'Design', position: 'UI/UX Designer', status: 'remote', joinDate: '2021-08-01' },
  { id: '3', name: 'Emily Davis', email: 'emily@company.com', department: 'Marketing', position: 'Marketing Manager', status: 'active', joinDate: '2023-01-10' },
  { id: '4', name: 'James Wilson', email: 'james@company.com', department: 'HR', position: 'HR Specialist', status: 'on-leave', joinDate: '2020-06-20' },
  { id: '5', name: 'Lisa Anderson', email: 'lisa@company.com', department: 'Finance', position: 'Financial Analyst', status: 'active', joinDate: '2022-11-05' },
  { id: '6', name: 'David Brown', email: 'david@company.com', department: 'Engineering', position: 'DevOps Engineer', status: 'remote', joinDate: '2021-04-15' },
];

const APP_ID = 'app-hrm';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('employees');
  const [employees] = useState<Employee[]>(sampleEmployees);
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [stateRestored, setStateRestored] = useState(false);
  const [expandedEmployee, setExpandedEmployee] = useState<string | null>(null);

  // Leave request form
  const [leaveForm, setLeaveForm] = useState({
    startDate: '',
    endDate: '',
    type: 'annual',
    reason: '',
  });

  const { user } = useAuth();
  const { navigateToApp } = useNavigation();

  // State sync
  const handleStateRestored = useCallback((state: AppState | null) => {
    if (state) {
      if (state.filters?.searchQuery) setSearchQuery(state.filters.searchQuery as string);
      if (state.filters?.departmentFilter) setDepartmentFilter(state.filters.departmentFilter as string);
      if (state.filters?.statusFilter) setStatusFilter(state.filters.statusFilter as string);
      if (state.uiState?.activeTab) setActiveTab(state.uiState.activeTab as string);
      if (state.uiState?.expandedEmployee) setExpandedEmployee(state.uiState.expandedEmployee as string);
      if (state.formDrafts?.leaveRequest) setLeaveForm(state.formDrafts.leaveRequest as typeof leaveForm);
      setStateRestored(true);
    }
  }, []);

  const { saveState } = useStateSync({
    appId: APP_ID,
    route: activeTab,
    formDrafts: { leaveRequest: leaveForm },
    filters: { searchQuery, departmentFilter, statusFilter },
    uiState: { activeTab, expandedEmployee },
    onStateRestored: handleStateRestored,
  });

  // Get unique departments
  const departments = [...new Set(employees.map(e => e.department))];

  // Filter employees
  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch = emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = departmentFilter === 'all' || emp.department === departmentFilter;
    const matchesStatus = statusFilter === 'all' || emp.status === statusFilter;
    return matchesSearch && matchesDept && matchesStatus;
  });

  // Stats
  const stats = {
    total: employees.length,
    active: employees.filter(e => e.status === 'active').length,
    remote: employees.filter(e => e.status === 'remote').length,
    onLeave: employees.filter(e => e.status === 'on-leave').length,
  };

  const getStatusBadge = (status: Employee['status']) => {
    const colors: Record<string, { bg: string; text: string }> = {
      active: { bg: '#d1fae5', text: '#065f46' },
      remote: { bg: '#dbeafe', text: '#1e40af' },
      'on-leave': { bg: '#fef3c7', text: '#92400e' },
    };
    return colors[status] || colors.active;
  };

  const handleLeaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Submitting leave request:', leaveForm);
    setLeaveForm({ startDate: '', endDate: '', type: 'annual', reason: '' });
    await saveState();
  };

  const hasDraft = leaveForm.startDate || leaveForm.endDate || leaveForm.reason;

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div>
          <h1 style={styles.headerTitle}>Human Resources</h1>
          <p style={{ fontSize: '12px', opacity: 0.9, marginTop: '2px' }}>
            Employee Management System
          </p>
        </div>
        <div style={{ textAlign: 'right', fontSize: '14px' }}>
          {user?.name || 'Guest'}
        </div>
      </header>

      {/* Navigation */}
      <nav style={styles.nav}>
        {['employees', 'leave-requests', 'attendance', 'payroll'].map((tab) => (
          <button
            key={tab}
            style={{
              ...styles.navItem,
              ...(activeTab === tab ? styles.navItemActive : {}),
            }}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'employees' && '👥 Employees'}
            {tab === 'leave-requests' && '📅 Leave Requests'}
            {tab === 'attendance' && '⏰ Attendance'}
            {tab === 'payroll' && '💰 Payroll'}
            {tab === 'leave-requests' && hasDraft && (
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
            backgroundColor: '#ede9fe', 
            borderRadius: '8px', 
            marginBottom: '16px',
            fontSize: '14px',
            color: '#5b21b6',
          }}>
            ✓ State restored from previous session
          </div>
        )}

        {/* Stats */}
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{stats.total}</div>
            <div style={styles.statLabel}>Total Employees</div>
          </div>
          <div style={styles.statCard}>
            <div style={{ ...styles.statValue, color: '#10b981' }}>{stats.active}</div>
            <div style={styles.statLabel}>Active</div>
          </div>
          <div style={styles.statCard}>
            <div style={{ ...styles.statValue, color: '#3b82f6' }}>{stats.remote}</div>
            <div style={styles.statLabel}>Remote</div>
          </div>
          <div style={styles.statCard}>
            <div style={{ ...styles.statValue, color: '#f59e0b' }}>{stats.onLeave}</div>
            <div style={styles.statLabel}>On Leave</div>
          </div>
        </div>

        {/* Employees Tab */}
        {activeTab === 'employees' && (
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>Employee Directory</h2>
            
            <div style={styles.searchBox}>
              <input
                type="text"
                placeholder="Search employees..."
                style={{ ...styles.input, flex: 1 }}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <select
                style={{ ...styles.select, width: 'auto' }}
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
              >
                <option value="all">All Departments</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
              <select
                style={{ ...styles.select, width: 'auto' }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="remote">Remote</option>
                <option value="on-leave">On Leave</option>
              </select>
            </div>

            {filteredEmployees.map((emp) => (
              <div 
                key={emp.id} 
                style={styles.employeeCard}
                onClick={() => setExpandedEmployee(expandedEmployee === emp.id ? null : emp.id)}
              >
                <div style={styles.avatar}>
                  {emp.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '16px' }}>{emp.name}</div>
                  <div style={{ color: '#6b7280', fontSize: '14px' }}>{emp.position}</div>
                  <div style={{ color: '#9ca3af', fontSize: '12px' }}>{emp.department}</div>
                  {expandedEmployee === emp.id && (
                    <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #e5e7eb' }}>
                      <div style={{ fontSize: '13px', color: '#6b7280' }}>
                        <div>📧 {emp.email}</div>
                        <div style={{ marginTop: '4px' }}>📅 Joined: {emp.joinDate}</div>
                      </div>
                    </div>
                  )}
                </div>
                <span style={{
                  ...styles.badge,
                  backgroundColor: getStatusBadge(emp.status).bg,
                  color: getStatusBadge(emp.status).text,
                }}>
                  {emp.status}
                </span>
              </div>
            ))}

            <div style={styles.stateInfo}>
              Click on an employee to expand. Your filters and expanded items are preserved.
            </div>
          </div>
        )}

        {/* Leave Requests Tab */}
        {activeTab === 'leave-requests' && (
          <div style={styles.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ ...styles.cardTitle, margin: 0 }}>Submit Leave Request</h2>
              {hasDraft && (
                <span style={{
                  padding: '4px 12px',
                  fontSize: '12px',
                  backgroundColor: '#fef3c7',
                  color: '#92400e',
                  borderRadius: '9999px',
                }}>
                  💾 Draft saved
                </span>
              )}
            </div>

            <form onSubmit={handleLeaveSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Start Date</label>
                  <input
                    type="date"
                    style={styles.input}
                    value={leaveForm.startDate}
                    onChange={(e) => setLeaveForm(prev => ({ ...prev, startDate: e.target.value }))}
                    required
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>End Date</label>
                  <input
                    type="date"
                    style={styles.input}
                    value={leaveForm.endDate}
                    onChange={(e) => setLeaveForm(prev => ({ ...prev, endDate: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Leave Type</label>
                <select
                  style={styles.select}
                  value={leaveForm.type}
                  onChange={(e) => setLeaveForm(prev => ({ ...prev, type: e.target.value }))}
                >
                  <option value="annual">Annual Leave</option>
                  <option value="sick">Sick Leave</option>
                  <option value="personal">Personal Leave</option>
                  <option value="unpaid">Unpaid Leave</option>
                </select>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Reason</label>
                <textarea
                  style={{ ...styles.input, minHeight: '80px', resize: 'vertical' }}
                  value={leaveForm.reason}
                  onChange={(e) => setLeaveForm(prev => ({ ...prev, reason: e.target.value }))}
                  placeholder="Describe the reason for your leave..."
                />
              </div>

              <button type="submit" style={styles.button}>
                Submit Request
              </button>
            </form>

            <div style={styles.stateInfo}>
              Form data is automatically saved as a draft
            </div>
          </div>
        )}

        {/* Attendance Tab */}
        {activeTab === 'attendance' && (
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>Attendance Tracking</h2>
            <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>⏰</div>
              <p>Attendance tracking and reports</p>
              <p style={{ fontSize: '14px', marginTop: '8px' }}>Coming soon...</p>
            </div>
          </div>
        )}

        {/* Payroll Tab */}
        {activeTab === 'payroll' && (
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>Payroll Management</h2>
            <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>💰</div>
              <p>Payroll processing and reports</p>
              <p style={{ fontSize: '14px', marginTop: '8px' }}>Coming soon...</p>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div style={{ ...styles.card, backgroundColor: '#faf5ff' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '12px' }}>
            Quick Navigation
          </h3>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              style={{ ...styles.button, backgroundColor: '#10b981' }}
              onClick={() => navigateToApp({ appId: 'app-crm' })}
            >
              Open CRM →
            </button>
            <button
              style={{ ...styles.button, backgroundColor: '#f59e0b' }}
              onClick={() => navigateToApp({ appId: 'app-pos' })}
            >
              Open POS →
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
