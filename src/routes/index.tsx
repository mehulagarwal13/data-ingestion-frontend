import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/layouts/AppLayout';
import { LoginPage } from '@/pages/auth/LoginPage';
import { SignupPage } from '@/pages/auth/SignupPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { SourcesPage } from '@/pages/SourcesPage';
import { TargetsPage } from '@/pages/TargetsPage';
import { PipelinesPage } from '@/pages/PipelinesPage';
import { PipelineBuilderPage } from '@/pages/PipelineBuilderPage';
import { ExecutionsPage } from '@/pages/ExecutionsPage';
import { LogsPage } from '@/pages/LogsPage';
import { UsersPage } from '@/pages/UsersPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { useAuthStore } from '@/store';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  return !isAuthenticated ? <>{children}</> : <Navigate to="/dashboard" replace />;
};

export const AppRoutes: React.FC = () => (
  <Routes>
    {/* Public Routes */}
    <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
    <Route path="/signup" element={<PublicRoute><SignupPage /></PublicRoute>} />

    {/* Protected Routes */}
    <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/sources" element={<SourcesPage />} />
      <Route path="/targets" element={<TargetsPage />} />
      <Route path="/pipelines" element={<PipelinesPage />} />
      <Route path="/pipelines/builder" element={<PipelineBuilderPage />} />
      <Route path="/executions" element={<ExecutionsPage />} />
      <Route path="/logs" element={<LogsPage />} />
      <Route path="/users" element={<UsersPage />} />
      <Route path="/settings" element={<SettingsPage />} />
    </Route>

    {/* Default Redirect */}
    <Route path="/" element={<Navigate to="/dashboard" replace />} />
    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>
);
