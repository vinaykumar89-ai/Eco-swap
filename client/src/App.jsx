import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import {
  AdminRoute,
  ProtectedRoute,
  PublicOnlyRoute,
} from './components/ProtectedRoute';

import LoginSelectionPage from './pages/LoginSelectionPage';
import StudentAuthPage from './pages/StudentAuthPage';
import AdminLoginPage from './pages/AdminLoginPage';
import HomePage from './pages/HomePage';
import MarketplacePage from './pages/MarketplacePage';
import WishlistPage from './pages/WishlistPage';
import LostFoundPage from './pages/LostFoundPage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboardPage from './pages/AdminDashboardPage';

function AppLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#f5faf5]">
      <Navbar />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-emerald-100 bg-white/80 py-6 text-center text-xs text-gray-500">
        EcoSwap Campus Marketplace • Give Items A Second Life 🌿
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route
              path="/login"
              element={
                <PublicOnlyRoute>
                  <LoginSelectionPage />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/login/student"
              element={
                <PublicOnlyRoute>
                  <StudentAuthPage />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/login/admin"
              element={
                <PublicOnlyRoute>
                  <AdminLoginPage />
                </PublicOnlyRoute>
              }
            />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <HomePage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/marketplace"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <MarketplacePage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/wishlist"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <WishlistPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/lost-and-found"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <LostFoundPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ProfilePage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AppLayout>
                    <AdminDashboardPage />
                  </AppLayout>
                </AdminRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
