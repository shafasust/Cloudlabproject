import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import TopNavbar from './components/TopNavbar';
import Sidebar from './components/Sidebar';
import Ec2Dashboard from './components/Ec2Dashboard';
import LaunchWizard from './components/LaunchWizard';
import InstanceTypesPage from './components/InstanceTypesPage';
import AMIsPage from './components/AMIsPage';
import SecurityGroupsPage from './components/SecurityGroupsPage';
import KeyPairsPage from './components/KeyPairsPage';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import FlashMessage from './components/common/FlashMessage';

/**
 * ProtectedRoute — Redirects to /login if not authenticated.
 */
function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-nova-bg flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <svg className="w-8 h-8 text-nova-purple animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span className="text-nova-sm text-nova-text-secondary">Loading...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

/**
 * AppLayout — Dashboard layout with navbar, sidebar, and main content area.
 */
function AppLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-nova-bg">
      {/* Fixed top navigation */}
      <TopNavbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

      {/* Main layout: sidebar + content */}
      <div className="flex pt-[56px]">
        {/* Left sidebar navigation */}
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {/* Main content area */}
        <main className="flex-1 lg:ml-[260px] p-6 min-h-[calc(100vh-56px)]">
          {children}
        </main>
      </div>

      {/* Global flash message overlay */}
      <FlashMessage />
    </div>
  );
}

/**
 * App — Root component with routing.
 */
export default function App() {
  return (
    <Routes>
      {/* Public routes — login and register (no sidebar/navbar) */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected routes — dashboard layout */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout><Ec2Dashboard /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/launch"
        element={
          <ProtectedRoute>
            <AppLayout><LaunchWizard /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/instance-types"
        element={
          <ProtectedRoute>
            <AppLayout><InstanceTypesPage /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/amis"
        element={
          <ProtectedRoute>
            <AppLayout><AMIsPage /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/security-groups"
        element={
          <ProtectedRoute>
            <AppLayout><SecurityGroupsPage /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/key-pairs"
        element={
          <ProtectedRoute>
            <AppLayout><KeyPairsPage /></AppLayout>
          </ProtectedRoute>
        }
      />

      {/* Catch-all: redirect to home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
