
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './layout/Layout';
import ErrorBoundary from './components/ErrorBoundary';
import ScrollToTop from './components/ScrollToTop';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { ToastProvider } from './context/ToastContext';
import {
  Dashboard,
  Research,
  Outreach,
  Analytics,
  ConversationHistory,
  LandingPage,
  Profile
} from './pages';

// Protected route wrapper
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/" replace />;
  return children;
};

function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>

        <AuthProvider>
          <DataProvider>
            <BrowserRouter>
              <ScrollToTop />
              <Routes>
                {/* Public Landing Page (with Login/Signup) */}
                <Route path="/" element={<LandingPage />} />

                {/* Protected app routes */}
                <Route element={
                  <ProtectedRoute><Layout /></ProtectedRoute>
                }>
                  <Route path="dashboard" element={<Dashboard />} />
                  <Route path="research" element={<Research />} />
                  <Route path="outreach" element={<Outreach />} />
                  <Route path="analytics" element={<Analytics />} />
                  <Route path="history" element={<ConversationHistory />} />
                  <Route path="profile" element={<Profile />} />
                </Route>

                {/* Catch-all redirect */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </DataProvider>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
