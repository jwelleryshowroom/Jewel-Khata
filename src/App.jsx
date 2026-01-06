import React, { useState } from 'react'; // Force Rebuild 2
import { InventoryProvider } from './context/InventoryContext'; // Switched to Inventory
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Reports from './components/Reports';
import DataManagement from './components/DataManagement';
import Login from './components/Login';
import PendingApproval from './components/PendingApproval';
import { LayoutDashboard, FileBarChart, Package } from 'lucide-react';

const AuthenticatedApp = () => {
  const { user } = useAuth();
  const [currentView, setCurrentView] = useState('dashboard');

  return (
    <InventoryProvider>
      <Layout setCurrentView={setCurrentView}>
        {/* Modern Floating Navigation Tabs */}
        <div style={{
          display: 'flex',
          marginBottom: '24px',
          background: 'rgba(255, 255, 255, 0.65)', // Glassy background
          backdropFilter: 'blur(12px)',
          padding: '6px',
          borderRadius: '50px', // Pill shape
          border: '1px solid rgba(255, 255, 255, 0.8)',
          boxShadow: '0 8px 32px rgba(184, 134, 11, 0.08)', // Subtle golden glow ambient
          flexShrink: 0,
          position: 'sticky',
          top: '10px',
          zIndex: 50,
          gap: '8px',
          maxWidth: '500px', // Limit width for elegance
          marginLeft: 'auto', // Center it
          marginRight: 'auto',
          width: '95%'
        }}>
          <button
            onClick={() => setCurrentView('dashboard')}
            style={{
              flex: 1,
              padding: '12px 20px',
              borderRadius: '40px',
              backgroundColor: currentView === 'dashboard' ? 'white' : 'transparent',
              color: currentView === 'dashboard' ? '#B8860B' : '#64748B', // Gold vs Slate
              fontWeight: currentView === 'dashboard' ? '700' : '500',
              fontSize: '0.95rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)', // Bouncy spring transition
              border: 'none',
              cursor: 'pointer',
              boxShadow: currentView === 'dashboard'
                ? '0 6px 16px rgba(184, 134, 11, 0.25), 0 2px 4px rgba(0,0,0,0.05)'
                : 'none',
              transform: currentView === 'dashboard' ? 'scale(1.02)' : 'scale(1)'
            }}
          >
            <span style={{ fontSize: '1.2rem', filter: currentView === 'dashboard' ? 'none' : 'grayscale(0.8)' }}>📦</span>
            Inventory
          </button>

          <button
            onClick={() => setCurrentView('reports')}
            style={{
              flex: 1,
              padding: '12px 20px',
              borderRadius: '40px',
              backgroundColor: currentView === 'reports' ? 'white' : 'transparent',
              color: currentView === 'reports' ? '#B8860B' : '#64748B',
              fontWeight: currentView === 'reports' ? '700' : '500',
              fontSize: '0.95rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
              border: 'none',
              cursor: 'pointer',
              boxShadow: currentView === 'reports'
                ? '0 6px 16px rgba(184, 134, 11, 0.25), 0 2px 4px rgba(0,0,0,0.05)'
                : 'none',
              transform: currentView === 'reports' ? 'scale(1.02)' : 'scale(1)'
            }}
          >
            <span style={{ fontSize: '1.2rem', filter: currentView === 'reports' ? 'none' : 'grayscale(0.8)' }}>📊</span>
            Reports
          </button>
        </div>

        {currentView === 'dashboard' && <Dashboard />}
        {currentView === 'reports' && <Reports />}
        {currentView === 'settings' && <DataManagement />}

      </Layout>
    </InventoryProvider>
  );
};

const AppContent = () => {
  const { user, isAllowed, loading } = useAuth();

  // Check for loading OR if authentication check is still pending (isAllowed is null)
  if (loading || isAllowed === null) return (
    <div className="loading-container">
      <div className="spinner"></div>
      <div style={{ fontWeight: 500, letterSpacing: '0.5px' }}>Loading Tracker...</div>
    </div>
  );

  if (!user) return <Login />;

  if (isAllowed === false) return <PendingApproval />;

  return <AuthenticatedApp />;
};

import { ThemeProvider } from './context/ThemeContext';

// ... other imports ...

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
