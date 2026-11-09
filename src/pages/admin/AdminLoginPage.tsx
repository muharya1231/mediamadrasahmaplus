import React, { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { ArrowLeft, Lock, User, Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-react';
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
  if (isAdminAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F6F8] dark:bg-black text-sm text-[#77777D]">
        Memeriksa sesi admin...
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!username.trim() || !password.trim()) {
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
    <div className="min-h-screen bg-[#F6F6F8] dark:bg-[#000000] text-black dark:text-white flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-3">
        <img
          src="/logo.svg"
          alt=""
          aria-hidden="true"
          className="mx-auto h-10 w-12 rounded-xs object-contain"
        />
        <h2 className="font-display text-2xl font-bold tracking-tight text-black dark:text-white">
          Media Madrasah — Admin CMS
        </h2>
        <p className="text-xs text-[#77777D]">
          Masuk ke area pengelolaan publikasi dan berkas redaksi.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <Link
          to="/"
          className="mb-4 inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-[#555555] transition-colors hover:text-[#DF2531] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF2531] dark:text-[#A0A0A5]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke halaman utama
        </Link>
        <div className="bg-white dark:bg-[#0C0C0D] py-8 px-6 shadow-md border border-[#E5E5EB] dark:border-[#242429] rounded-sm sm:px-10">
          
          {errorMessage && (
            <div className="mb-6 p-3 bg-red-50 dark:bg-[#1E080A] border border-red-200 dark:border-[#641116] rounded-xs flex items-start gap-2.5 text-xs text-red-800 dark:text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#DF2531]" />
              <span>{errorMessage}</span>
            </div>
          )}

          {adminAuthError && (
            <div className="mb-6 p-3 bg-amber-50 dark:bg-[#1E1708] border border-amber-200 dark:border-[#644B16] rounded-xs text-xs text-amber-900 dark:text-amber-200">
              <p>{adminAuthError}</p>
              <button
                type="button"
                onClick={refreshAdminSession}
                className="mt-2 font-semibold underline"
              >
                Coba periksa sesi lagi
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Username */}
            <div className="space-y-1.5">
              <label 
                htmlFor="username" 
                className="block text-xs font-semibold text-black dark:text-white"
              >
                Nama Pengguna (Username)
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#77777D] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  required
                  disabled={isLoading}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan nama pengguna"
                  className="w-full pl-9 pr-3 py-2 text-xs bg-[#F6F6F8] dark:bg-[#161618] border border-[#E5E5EB] dark:border-[#242429] rounded-xs text-black dark:text-white focus:outline-none focus:border-[#DF2531]"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label 
                htmlFor="password" 
                className="block text-xs font-semibold text-black dark:text-white"
              >
                Kata Sandi (Password)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#77777D] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  disabled={isLoading}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full pl-9 pr-10 py-2 text-xs bg-[#F6F6F8] dark:bg-[#161618] border border-[#E5E5EB] dark:border-[#242429] rounded-xs text-black dark:text-white focus:outline-none focus:border-[#DF2531]"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  disabled={isLoading}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#77777D] hover:text-black dark:hover:text-white"
                  title={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center items-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#DF2531] hover:bg-[#C01A25] rounded-xs transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Memverifikasi Sesi...</span>
                  </>
                ) : (
                  <span>Masuk ke Panel Admin</span>
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 pt-4 border-t border-[#E5E5EB] dark:border-[#242429] text-center">
            <p className="text-[11px] text-[#77777D]">
              Sesi dilindungi verifikasi server dan cookie HttpOnly. Akses terbatas untuk root administrator.
            </p>
          </div>

        </div>
      </div>

    </div>
  );
};
