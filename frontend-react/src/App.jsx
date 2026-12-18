import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell';
import EngineerRoute from './components/EngineerRoute';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { OperationsProvider } from './context/OperationsContext';
import { ToastProvider } from './context/ToastContext';
import AnalyticsPage from './pages/AnalyticsPage';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import EngineersPage from './pages/EngineersPage';
import IncidentsPage from './pages/IncidentsPage';
import ProfilePage from './pages/ProfilePage';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <OperationsProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<AuthPage mode="login" />} />
              <Route path="/register" element={<AuthPage mode="register" />} />
              <Route
                element={
                  <ProtectedRoute>
                    <AppShell />
                  </ProtectedRoute>
                }
              >
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/incidents" element={<IncidentsPage />} />
                <Route
                  path="/engineers"
                  element={
                    <EngineerRoute>
                      <EngineersPage />
                    </EngineerRoute>
                  }
                />
                <Route
                  path="/analytics"
                  element={
                    <EngineerRoute>
                      <AnalyticsPage />
                    </EngineerRoute>
                  }
                />
                <Route path="/profile" element={<ProfilePage />} />
              </Route>
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </BrowserRouter>
        </OperationsProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
