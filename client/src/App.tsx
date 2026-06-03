import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';

import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { SocketProvider } from './context/SocketContext';
import { ModalProvider } from './components/Modal';

import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import Chatbot from './components/Chatbot';
import { ScrollToTop } from './components/ScrollToTop';

// Pages
import { HomePage } from './pages/HomePage';
import { SearchPage } from './pages/SearchPage';
import { BookingPage } from './pages/BookingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { CartPage } from './pages/CartPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminPage } from './pages/AdminPage';
import { PromotionsPage } from './pages/PromotionsPage';
import { AboutPage } from './pages/AboutPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { MaintenancePage } from './pages/MaintenancePage';

const ProtectedRoute = ({
  children,
  adminOnly = false,
}: {
  children: React.ReactNode;
  adminOnly?: boolean;
}) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

const AppContent = () => {
  const { user } = useAuth();
  const location = useLocation();

  const [isMaintenance, setIsMaintenance] = useState(false);
  const [loadingMaintenance, setLoadingMaintenance] =
    useState(true);

  const isAuthPage = ['/login', '/register'].includes(
    location.pathname
  );

  const isAdminPage =
    location.pathname.startsWith('/admin');

  // =========================
  // CHECK MAINTENANCE MODE
  // =========================
  useEffect(() => {
    const fetchMaintenance = async () => {
      try {
        const res = await fetch(
          'http://localhost:3000/api/settings'
        );

        const data = await res.json();

        setIsMaintenance(
  data?.maintenance_mode || false
);
      } catch (err) {
        console.error(
          'Maintenance fetch error:',
          err
        );
      } finally {
        setLoadingMaintenance(false);
      }
    };

    fetchMaintenance();

    // AUTO REFRESH mỗi 5s
    const interval = setInterval(() => {
      fetchMaintenance();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // =========================
  // LOADING
  // =========================
  if (loadingMaintenance) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // =========================
  // MAINTENANCE MODE
  // =========================
  if (
    isMaintenance &&
    user?.role !== 'admin' &&
    !isAdminPage &&
    !isAuthPage
  ) {
    return <MaintenancePage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 selection:bg-blue-100 selection:text-blue-900">
      <ScrollToTop />

      {!isAuthPage && !isAdminPage && <Navbar />}

      <main className="flex-1 min-h-screen">
        <Routes>
          <Route path="/" element={<HomePage />} />

          <Route
            path="/search"
            element={<SearchPage />}
          />

          <Route
            path="/promotions"
            element={<PromotionsPage />}
          />

          <Route
            path="/about"
            element={<AboutPage />}
          />

          <Route
            path="/booking/:id"
            element={
              <ProtectedRoute>
                <BookingPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/login"
            element={<LoginPage />}
          />

          <Route
            path="/register"
            element={<RegisterPage />}
          />

          <Route
            path="/cart"
            element={
              <ProtectedRoute>
                <CartPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/*"
            element={
              <ProtectedRoute adminOnly>
                <AdminPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/forgot-password"
            element={<ForgotPasswordPage />}
          />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </main>

      {!isAuthPage && !isAdminPage && <Footer />}

      {!isAdminPage && !isMaintenance && (
        <Chatbot />
      )}

      <Toaster
        position="top-center"
        expand={true}
        richColors
        closeButton
      />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <CartProvider>
          <ModalProvider>
            <AppContent />
          </ModalProvider>
        </CartProvider>
      </SocketProvider>
    </AuthProvider>
  );
}