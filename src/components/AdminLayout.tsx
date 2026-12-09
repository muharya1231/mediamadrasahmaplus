import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  UploadCloud, 
  LogOut, 
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';
import { usePublications } from '../context/PublicationContext';

interface AdminLayoutProps {
  children: React.ReactNode;
  title: string;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children, title }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    logoutAdmin,
    adminUsername,
    adminRole,
    publications,
    publicationsError,
  } = usePublications();
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const handleLogout = async () => {
    setLogoutError(null);
    try {
      await logoutAdmin();
      navigate('/admin');
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : 'Tidak dapat keluar dari sesi admin.',
      );
    }
  };

  const navItems = [
    { label: 'Ringkasan Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Kelola Publikasi', href: '/admin/publications', icon: FileText },
    { label: 'Tambah Publikasi', href: '/admin/publications/new', icon: UploadCloud },
  ];
  if (adminRole === 'super_admin') {
    navItems.push({ label: 'Kelola Akun Admin', href: '/admin/accounts', icon: ShieldCheck });
  }

  const totalCount = publications.length;
  const publishedCount = publications.filter(p => p.status === 'published').length;
  const draftCount = publications.filter(p => p.status === 'draft').length;

  return (
    <div className="min-h-screen bg-[#F6F6F8] dark:bg-[#000000] text-black dark:text-white flex flex-col md:flex-row">
      
      {/* Admin Sidebar with #000000 and #DF2531 accents */}
      <aside className="w-full md:w-64 bg-black text-white flex flex-col justify-between shrink-0 border-r border-[#242429]">
        <div>
          {/* Brand & Area Title */}
          <div className="p-6 border-b border-[#242429]">
            <div className="flex items-center gap-3">
              <img
                src="/logo.svg"
                alt=""
                aria-hidden="true"
                className="h-7 w-8 shrink-0 rounded-xs object-contain"
              />
              <div>
                <h2 className="font-display font-bold text-sm text-white tracking-wide">
                  Media Madrasah
                </h2>
                <span className="text-[10px] tracking-wider uppercase text-[#DF2531] font-mono font-semibold">
                  Panel Kurasi Redaksi
                </span>
              </div>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="p-4 space-y-1 text-xs">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xs transition-colors ${
                    isActive
                      ? 'bg-[#DF2531] text-white font-semibold shadow-xs'
                      : 'text-stone-300 hover:bg-[#161618] hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Quick Metrics in Sidebar */}
          <div className="mx-4 my-2 p-3 bg-[#0D0D0E] rounded-xs border border-[#242429] text-[11px] space-y-1.5 text-stone-300">
            <div className="flex justify-between text-stone-400">
              <span>Total Naskah:</span>
              <span className="font-bold text-white tabular-nums">{totalCount}</span>
            </div>
            <div className="flex justify-between text-stone-400">
              <span>Terbit (Published):</span>
              <span className="font-bold text-[#DF2531] tabular-nums">{publishedCount}</span>
            </div>
            <div className="flex justify-between text-stone-400">
              <span>Draf (Draft):</span>
              <span className="font-bold text-amber-400 tabular-nums">{draftCount}</span>
            </div>
          </div>
        </div>

        {/* Sidebar account identity and logout */}
        <div className="p-4 border-t border-[#242429] space-y-3">
          <div className="flex items-center justify-between text-xs text-stone-300">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#DF2531]" />
              <span className="font-medium truncate max-w-[120px]">
                {adminUsername || (adminRole === 'super_admin' ? 'Super Admin' : 'Admin')}
              </span>
            </div>
            <span className="text-[10px] text-stone-400 uppercase font-mono">Aman</span>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <Link
              to="/"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-[11px] bg-[#161618] hover:bg-[#202024] rounded-xs transition-colors text-white"
              title="Kembali ke halaman utama"
            >
              <ArrowLeft className="w-3 h-3 text-[#DF2531]" />
              <span>Kembali ke Beranda</span>
            </Link>

            <button
              onClick={handleLogout}
              className="inline-flex items-center justify-center p-1.5 bg-[#29080A] hover:bg-[#DF2531] border border-[#641116] rounded-xs text-stone-200 transition-colors cursor-pointer"
              title="Keluar dari Panel Admin"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Topbar */}
        <header className="bg-white dark:bg-[#0C0C0D] border-b border-[#E5E5EB] dark:border-[#242429] px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="font-display text-lg font-bold text-black dark:text-white">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="px-2 py-1 bg-[#F6F6F8] dark:bg-[#161618] text-[#555555] dark:text-[#A0A0A5] rounded-xs border border-[#E5E5EB] dark:border-[#242429] font-mono">
              Role: {adminRole === 'super_admin' ? 'Super Admin' : 'Admin'}
            </span>
          </div>
        </header>
        {logoutError && (
          <p role="alert" className="px-6 pt-4 text-xs text-red-700 dark:text-red-300">
            {logoutError}
          </p>
        )}
        {publicationsError && (
          <p role="alert" className="px-6 pt-4 text-xs text-red-700 dark:text-red-300">
            {publicationsError}
          </p>
        )}

        {/* Page Content */}
        <main className="p-6 lg:p-8 flex-1 overflow-auto">
          {children}
        </main>

      </div>

    </div>
  );
};
