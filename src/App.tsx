import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ApplicationsProvider } from './context/ApplicationsContext';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { DashboardPage } from './pages/DashboardPage';
import { BoardPage } from './pages/BoardPage';
import { ListViewPage } from './pages/ListViewPage';
import { AddApplicationPage } from './pages/AddApplicationPage';
import { DetailPage } from './pages/DetailPage';
import { EditApplicationPage } from './pages/EditApplicationPage';
import { CoachPage } from './pages/CoachPage';

export default function App() {
  return (
    <Router>
      <ToastProvider>
        <AuthProvider>
          <ApplicationsProvider>
            <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans antialiased selection:bg-blue-500 selection:text-white">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  {/* Public routes */}
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<SignupPage />} />

                  {/* Protected Application Routes */}
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute>
                        <DashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/board"
                    element={
                      <ProtectedRoute>
                        <BoardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/applications"
                    element={
                      <ProtectedRoute>
                        <ListViewPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/applications/new"
                    element={
                      <ProtectedRoute>
                        <AddApplicationPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/applications/:id"
                    element={
                      <ProtectedRoute>
                        <DetailPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/applications/:id/edit"
                    element={
                      <ProtectedRoute>
                        <EditApplicationPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/coach"
                    element={
                      <ProtectedRoute>
                        <CoachPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/chat"
                    element={
                      <ProtectedRoute>
                        <CoachPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Catch all */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
            </div>
          </ApplicationsProvider>
        </AuthProvider>
      </ToastProvider>
    </Router>
  );
}

