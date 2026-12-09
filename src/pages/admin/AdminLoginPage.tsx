import React, { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Lock,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { usePublications } from '../../context/PublicationContext';
import { ApiClientError } from '../../lib/api';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    isAdminAuthenticated,
    isAdminAuthLoading,
    adminAuthError,
    refreshAdminSession,
    loginAdmin,
  } = usePublications();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (isAdminAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!username.trim() || !password) {
      setErrorMessage('Kredensial tidak valid. Silakan periksa kembali nama pengguna dan kata sandi.');
      return;
    }

    setIsLoading(true);
    try {
      await loginAdmin(username, password);
      navigate('/admin/dashboard');
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 401) {
        setErrorMessage('Kredensial tidak valid. Silakan periksa kembali nama pengguna dan kata sandi.');
      } else if (error instanceof ApiClientError && error.status === 429) {
        setErrorMessage('Terlalu banyak percobaan masuk. Silakan coba lagi beberapa saat.');
      } else if (
        error instanceof ApiClientError &&
        error.code === 'server_configuration_error'
      ) {
        setErrorMessage(
          'Server belum dikonfigurasi sepenuhnya. Hubungi administrator untuk memeriksa pengaturan Supabase.',
        );
      } else if (
        error instanceof ApiClientError &&
        error.code === 'rate_limit_unavailable'
      ) {
        setErrorMessage(
          'Layanan login sementara tidak dapat mengakses database. Periksa koneksi Supabase dan konfigurasi server.',
        );
      } else {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Login gagal karena layanan tidak dapat dihubungi.',
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main
      className="min-h-screen flex flex-col justify-center bg-[#F6F6F8] px-4 py-12 text-black dark:bg-black dark:text-white sm:px-6 lg:px-8"
      aria-busy={isAdminAuthLoading}
    >
      {isAdminAuthLoading ? (
        <div role="status" aria-live="polite" className="text-center text-sm text-[#77777D]">
          Memeriksa sesi admin...
        </div>
      ) : (
        <div className="w-full sm:mx-auto sm:max-w-md">
          <header className="space-y-3 text-center">
            <img src="/logo.svg" alt="" aria-hidden="true" className="mx-auto h-10 w-12 object-contain" />
            <h1 id="admin-login-title" className="font-display text-2xl font-bold tracking-tight">
              Media Madrasah — Admin CMS
            </h1>
            <p className="text-xs text-[#77777D]">
              Masuk ke area pengelolaan publikasi dan berkas redaksi.
            </p>
          </header>

          <section aria-labelledby="admin-login-title" className="mt-8">
            <Link
              to="/"
              className="mb-4 inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-[#555555] transition-colors hover:text-[#DF2531] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF2531] dark:text-[#A0A0A5]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kembali ke halaman utama
            </Link>

            <div className="rounded-sm border border-[#E5E5EB] bg-white px-6 py-8 shadow-md dark:border-[#242429] dark:bg-[#0C0C0D] sm:px-10">
              {errorMessage && (
                <div role="alert" className="mb-6 flex items-start gap-2.5 rounded-xs border border-red-200 bg-red-50 p-3 text-xs text-red-800 dark:border-[#641116] dark:bg-[#1E080A] dark:text-red-300">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DF2531]" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {adminAuthError && (
                <div role="alert" className="mb-6 rounded-xs border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-[#644B16] dark:bg-[#1E1708] dark:text-amber-200">
                  <p>{adminAuthError}</p>
                  <button type="button" onClick={refreshAdminSession} className="mt-2 font-semibold underline">
                    Coba periksa sesi lagi
                  </button>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <label htmlFor="username" className="block text-xs font-semibold">Nama Pengguna (Username)</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77777D]" aria-hidden="true" />
                    <input
                      id="username"
                      name="username"
                      type="text"
                      autoComplete="username"
                      spellCheck={false}
                      required
                      disabled={isLoading}
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Masukkan nama pengguna"
                      className="w-full rounded-xs border border-[#E5E5EB] bg-[#F6F6F8] py-2 pl-9 pr-3 text-xs text-black focus:border-[#DF2531] focus:outline-none dark:border-[#242429] dark:bg-[#161618] dark:text-white"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="password" className="block text-xs font-semibold">Kata Sandi (Password)</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77777D]" aria-hidden="true" />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      spellCheck={false}
                      required
                      disabled={isLoading}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan kata sandi"
                      className="w-full rounded-xs border border-[#E5E5EB] bg-[#F6F6F8] py-2 pl-9 pr-10 text-xs text-black focus:border-[#DF2531] focus:outline-none dark:border-[#242429] dark:bg-[#161618] dark:text-white"
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                      aria-pressed={showPassword}
                      disabled={isLoading}
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#77777D] hover:text-black disabled:opacity-50 dark:hover:text-white"
                      title={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xs bg-[#DF2531] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#C01A25] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF2531]"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Memverifikasi...
                    </>
                  ) : (
                    'Masuk ke Panel Admin'
                  )}
                </button>
              </form>

              <div className="mt-6 border-t border-[#E5E5EB] pt-4 text-center dark:border-[#242429]">
                <p className="text-[11px] text-[#77777D]">
                  Sesi dilindungi verifikasi server dan cookie HttpOnly. Hak akses mengikuti peran administrator.
                </p>
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
};
