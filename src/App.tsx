import React, { useEffect, useRef, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate, Outlet } from 'react-router-dom';
import { animate } from 'animejs';
import { PublicationProvider } from './context/PublicationContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CookieNotice } from './components/CookieNotice';

// Pages
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { KaryaPage } from './pages/KaryaPage';
import { KaryaDetailPage } from './pages/KaryaDetailPage';
import { MajalahPage } from './pages/MajalahPage';
import { MajalahDetailPage } from './pages/MajalahDetailPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Admin Pages
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminPublicationsPage } from './pages/admin/AdminPublicationsPage';
import { AdminUploadPage } from './pages/admin/AdminUploadPage';
import { AdminEditPage } from './pages/admin/AdminEditPage';
import { AdminAccountsPage } from './pages/admin/AdminAccountsPage';
import { usePublications } from './context/PublicationContext';

// Scroll to top helper
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

// Public Layout Wrapper
function PublicLayout({ children }: { children: React.ReactNode }) {
  const { publicationsError } = usePublications();
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-black text-black dark:text-white transition-colors">
      <Header />
      {publicationsError && (
        <p role="alert" className="mx-auto mt-4 w-full max-w-7xl px-6 text-sm text-red-700 dark:text-red-300">
          Publikasi belum dapat dimuat. Coba muat ulang halaman beberapa saat lagi.
        </p>
      )}
      <main className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}

function AdminProtectedRoute() {
  const {
    isAdminAuthenticated,
    isAdminAuthLoading,
    adminAuthError,
    refreshAdminSession,
    logoutAdmin,
  } = usePublications();
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const handleLogout = async () => {
    setLogoutError(null);
    try {
      await logoutAdmin();
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : 'Tidak dapat keluar dari sesi admin.',
      );
    }
  };

  if (isAdminAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F6F8] dark:bg-black text-sm text-[#77777D]">
        Memeriksa sesi admin...
      </div>
    );
  }

  if (adminAuthError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#F6F6F8] dark:bg-black text-sm text-[#77777D]">
        <p>{adminAuthError}</p>
        <button
          type="button"
          onClick={refreshAdminSession}
          className="rounded-xs bg-[#DF2531] px-4 py-2 text-white"
        >
          Coba lagi
        </button>
        {logoutError && <p role="alert">{logoutError}</p>}
      </div>
    );
  }

  return isAdminAuthenticated ? <Outlet /> : <Navigate to="/admin" replace />;
}

function SuperAdminProtectedRoute() {
  const { adminRole } = usePublications();
  return adminRole === 'super_admin'
    ? <Outlet />
    : <Navigate to="/admin/dashboard" replace />;
}

function AppRoutes() {
  const location = useLocation();
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const page = pageRef.current;
    if (!page || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const transition = animate(page, {
      opacity: [0, 1],
      y: [8, 0],
      duration: 240,
    });

    return () => {
      transition.cancel();
    };
  }, [location.pathname]);

  return (
    <div ref={pageRef}>
      <Routes>
        {/* Public Routes (Strictly NO admin links in public Header/Footer) */}
        <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
        <Route path="/about" element={<PublicLayout><AboutPage /></PublicLayout>} />
        <Route path="/karya" element={<PublicLayout><KaryaPage /></PublicLayout>} />
        <Route path="/karya/:slug" element={<PublicLayout><KaryaDetailPage /></PublicLayout>} />
        <Route path="/majalah" element={<PublicLayout><MajalahPage /></PublicLayout>} />
        <Route path="/majalah/:slug" element={<PublicLayout><MajalahDetailPage /></PublicLayout>} />

        {/* Admin login and server-protected CMS routes */}
        <Route path="/admin" element={<AdminLoginPage />} />
        <Route element={<AdminProtectedRoute />}>
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="/admin/publications" element={<AdminPublicationsPage />} />
          <Route path="/admin/publications/new" element={<AdminUploadPage />} />
          <Route path="/admin/publications/:id/edit" element={<AdminEditPage />} />
          <Route element={<SuperAdminProtectedRoute />}>
            <Route path="/admin/accounts" element={<AdminAccountsPage />} />
          </Route>
        </Route>

        {/* 404 Route */}
        <Route path="*" element={<PublicLayout><NotFoundPage /></PublicLayout>} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <PublicationProvider>
      <BrowserRouter>
        <ScrollToTop />
        <AppRoutes />
        <CookieNotice />
      </BrowserRouter>
    </PublicationProvider>
  );
}
