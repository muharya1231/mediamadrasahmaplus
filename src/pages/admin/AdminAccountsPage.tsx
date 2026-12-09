import React, { useEffect, useState } from 'react';
import { ShieldCheck, UserPlus, UserRoundCheck, UserRoundX } from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { apiRequest } from '../../lib/api';

interface AdminAccount {
  id: string;
  username: string;
  role: 'admin';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface AdminAccountPage {
  items: AdminAccount[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Permintaan akun admin tidak dapat diselesaikan.';
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export const AdminAccountsPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [accountPage, setAccountPage] = useState<AdminAccountPage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [pendingAccountId, setPendingAccountId] = useState<string | null>(null);
  const [resetAccountId, setResetAccountId] = useState<string | null>(null);
  const [resetPassword, setResetPassword] = useState('');
  const [resetPasswordConfirmation, setResetPasswordConfirmation] = useState('');

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setListError(null);
    void apiRequest<AdminAccountPage>(`/api/admin/accounts?page=${page}&pageSize=50`)
      .then((result) => {
        if (active) setAccountPage(result);
      })
      .catch((error: unknown) => {
        if (active) setListError(errorMessage(error));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, refreshVersion]);

  const refreshList = () => setRefreshVersion((version) => version + 1);

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setActionError(null);
    setNotice(null);
    if (password.length < 12) {
      setActionError('Kata sandi admin baru harus memiliki minimal 12 karakter.');
      return;
    }
    if (password !== passwordConfirmation) {
      setActionError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setIsCreating(true);
    try {
      await apiRequest<{ account: AdminAccount }>('/api/admin/accounts', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      setUsername('');
      setPassword('');
      setPasswordConfirmation('');
      setPage(1);
      refreshList();
      setNotice('Akun admin berhasil dibuat. Username dan password di-hash di server.');
    } catch (error) {
      setActionError(errorMessage(error));
    } finally {
      setIsCreating(false);
    }
  };

  const handleToggleActive = async (account: AdminAccount) => {
    const nextActive = !account.isActive;
    const confirmation = nextActive
      ? `Aktifkan kembali akun ${account.username}?`
      : `Nonaktifkan akun ${account.username}? Sesi yang sedang berjalan akan dicabut.`;
    if (!window.confirm(confirmation)) return;

    setActionError(null);
    setNotice(null);
    setPendingAccountId(account.id);
    try {
      await apiRequest<{ account: AdminAccount }>(
        `/api/admin/accounts/${encodeURIComponent(account.id)}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ isActive: nextActive }),
        },
      );
      setNotice(`Akun ${account.username} berhasil ${nextActive ? 'diaktifkan' : 'dinonaktifkan'}.`);
      refreshList();
    } catch (error) {
      setActionError(errorMessage(error));
    } finally {
      setPendingAccountId(null);
    }
  };

  const handleResetPassword = async (
    event: React.FormEvent<HTMLFormElement>,
    account: AdminAccount,
  ) => {
    event.preventDefault();
    setActionError(null);
    setNotice(null);
    if (resetPassword.length < 12) {
      setActionError('Kata sandi baru harus memiliki minimal 12 karakter.');
      return;
    }
    if (resetPassword !== resetPasswordConfirmation) {
      setActionError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setPendingAccountId(account.id);
    try {
      await apiRequest<{ account: AdminAccount }>(
        `/api/admin/accounts/${encodeURIComponent(account.id)}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ password: resetPassword }),
        },
      );
      setResetAccountId(null);
      setResetPassword('');
      setResetPasswordConfirmation('');
      setNotice(`Password akun ${account.username} berhasil diubah. Sesi sebelumnya telah dicabut.`);
      refreshList();
    } catch (error) {
      setActionError(errorMessage(error));
    } finally {
      setPendingAccountId(null);
    }
  };

  const accounts = accountPage?.items ?? [];
  const pagination = accountPage?.pagination;

  return (
    <AdminLayout title="Kelola Akun Admin">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex items-start gap-3">
          <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-[#DF2531]" aria-hidden="true" />
          <div>
            <h2 className="font-display text-xl font-bold text-black dark:text-white">
              Akun administrator
            </h2>
            <p className="mt-1 text-sm text-[#77777D]">
              Buat, nonaktifkan, aktifkan, atau atur ulang password admin biasa. Superadmin tidak dapat dibuat dari halaman ini.
            </p>
          </div>
        </header>

        {actionError && (
          <p role="alert" className="rounded-xs border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-[#641116] dark:bg-[#1E080A] dark:text-red-300">
            {actionError}
          </p>
        )}
        {notice && (
          <p role="status" aria-live="polite" className="rounded-xs border border-green-200 bg-green-50 p-3 text-sm text-green-900 dark:border-green-900 dark:bg-green-950/40 dark:text-green-200">
            {notice}
          </p>
        )}

        <section aria-labelledby="create-admin-heading" className="border border-[#E5E5EB] bg-white p-5 dark:border-[#242429] dark:bg-[#0C0C0D] sm:p-6">
          <div className="mb-5">
            <h3 id="create-admin-heading" className="font-display text-base font-bold text-black dark:text-white">
              Buat akun admin
            </h3>
            <p className="mt-1 text-sm text-[#77777D]">
              Username diindeks dengan HMAC dan dienkripsi agar dapat ditampilkan kepada superadmin; username dan password diverifikasi dengan Argon2id.
            </p>
          </div>
          <form onSubmit={handleCreate} className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="new-admin-username" className="block text-sm font-medium">
                Username
              </label>
              <input
                id="new-admin-username"
                name="username"
                autoComplete="off"
                required
                maxLength={128}
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                disabled={isCreating}
                className="min-h-11 w-full rounded-xs border border-[#E5E5EB] bg-[#F6F6F8] px-3 text-sm text-black focus:border-[#DF2531] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DF2531] dark:border-[#242429] dark:bg-[#161618] dark:text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="new-admin-password" className="block text-sm font-medium">
                Password (minimal 12 karakter)
              </label>
              <input
                id="new-admin-password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={12}
                maxLength={1024}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={isCreating}
                className="min-h-11 w-full rounded-xs border border-[#E5E5EB] bg-[#F6F6F8] px-3 text-sm text-black focus:border-[#DF2531] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DF2531] dark:border-[#242429] dark:bg-[#161618] dark:text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="confirm-admin-password" className="block text-sm font-medium">
                Konfirmasi password
              </label>
              <input
                id="confirm-admin-password"
                name="passwordConfirmation"
                type="password"
                autoComplete="new-password"
                required
                minLength={12}
                maxLength={1024}
                value={passwordConfirmation}
                onChange={(event) => setPasswordConfirmation(event.target.value)}
                disabled={isCreating}
                className="min-h-11 w-full rounded-xs border border-[#E5E5EB] bg-[#F6F6F8] px-3 text-sm text-black focus:border-[#DF2531] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DF2531] dark:border-[#242429] dark:bg-[#161618] dark:text-white"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={isCreating}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xs bg-[#DF2531] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#C01A25] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF2531]"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                {isCreating ? 'Membuat akun…' : 'Buat akun admin'}
              </button>
            </div>
          </form>
        </section>

        <section aria-labelledby="admin-list-heading" className="border border-[#E5E5EB] bg-white dark:border-[#242429] dark:bg-[#0C0C0D]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5EB] p-5 dark:border-[#242429]">
            <div>
              <h3 id="admin-list-heading" className="font-display text-base font-bold text-black dark:text-white">
                Daftar akun admin
              </h3>
              {pagination && (
                <p className="mt-1 text-sm text-[#77777D]">
                  {pagination.total} akun · halaman {pagination.page} dari {Math.max(1, pagination.totalPages)}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={refreshList}
              disabled={isLoading}
              className="min-h-11 rounded-xs border border-[#E5E5EB] px-3 text-sm font-semibold text-[#555555] hover:border-[#DF2531] hover:text-[#DF2531] disabled:opacity-60 dark:border-[#242429] dark:text-[#A0A0A5]"
            >
              Muat ulang
            </button>
          </div>

          {isLoading ? (
            <p role="status" aria-live="polite" className="p-8 text-center text-sm text-[#77777D]">
              Memuat akun admin…
            </p>
          ) : listError ? (
            <p role="alert" className="p-5 text-sm text-red-700 dark:text-red-300">
              {listError}
            </p>
          ) : accounts.length === 0 ? (
            <div className="p-8 text-center">
              <p className="font-semibold text-black dark:text-white">Belum ada akun admin biasa.</p>
              <p className="mt-1 text-sm text-[#77777D]">Buat akun pertama melalui formulir di atas.</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="border-b border-[#E5E5EB] bg-[#F6F6F8] text-[#555555] dark:border-[#242429] dark:bg-[#050506] dark:text-[#A0A0A5]">
                    <tr>
                      <th scope="col" className="p-4">Username</th>
                      <th scope="col" className="p-4">Peran</th>
                      <th scope="col" className="p-4">Status</th>
                      <th scope="col" className="p-4">Dibuat</th>
                      <th scope="col" className="p-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5EB] dark:divide-[#242429]">
                    {accounts.map((account) => (
                      <React.Fragment key={account.id}>
                        <tr>
                          <td className="p-4 font-semibold text-black dark:text-white">{account.username}</td>
                          <td className="p-4 text-[#555555] dark:text-[#A0A0A5]">Admin</td>
                          <td className="p-4">
                            <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                              account.isActive
                                ? 'bg-green-50 text-green-800 dark:bg-green-950/50 dark:text-green-300'
                                : 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300'
                            }`}>
                              {account.isActive ? 'Aktif' : 'Nonaktif'}
                            </span>
                          </td>
                          <td className="p-4 text-[#77777D]">
                            <time dateTime={account.createdAt}>
                              {dateFormatter.format(new Date(account.createdAt))}
                            </time>
                          </td>
                          <td className="p-4">
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                disabled={pendingAccountId === account.id}
                                onClick={() => void handleToggleActive(account)}
                                className="inline-flex min-h-11 items-center gap-1.5 rounded-xs border border-[#E5E5EB] px-3 text-xs font-semibold text-[#555555] hover:border-[#DF2531] hover:text-[#DF2531] disabled:opacity-50 dark:border-[#242429] dark:text-[#A0A0A5]"
                              >
                                {account.isActive
                                  ? <><UserRoundX className="h-4 w-4" aria-hidden="true" /> Nonaktifkan</>
                                  : <><UserRoundCheck className="h-4 w-4" aria-hidden="true" /> Aktifkan</>}
                              </button>
                              <button
                                type="button"
                                disabled={pendingAccountId === account.id}
                                onClick={() => {
                                  setActionError(null);
                                  setResetPassword('');
                                  setResetPasswordConfirmation('');
                                  setResetAccountId((current) => current === account.id ? null : account.id);
                                }}
                                className="min-h-11 rounded-xs border border-[#E5E5EB] px-3 text-xs font-semibold text-[#555555] hover:border-[#DF2531] hover:text-[#DF2531] disabled:opacity-50 dark:border-[#242429] dark:text-[#A0A0A5]"
                              >
                                Atur password
                              </button>
                            </div>
                          </td>
                        </tr>
                        {resetAccountId === account.id && (
                          <tr>
                            <td colSpan={5} className="bg-[#F6F6F8] p-4 dark:bg-[#111113]">
                              <form
                                onSubmit={(event) => void handleResetPassword(event, account)}
                                className="grid gap-3 md:grid-cols-[1fr_1fr_auto_auto]"
                              >
                                <div className="space-y-1">
                                  <label htmlFor={`reset-password-${account.id}`} className="block text-xs font-semibold">
                                    Password baru (minimal 12 karakter)
                                  </label>
                                  <input
                                    id={`reset-password-${account.id}`}
                                    type="password"
                                    autoComplete="new-password"
                                    required
                                    minLength={12}
                                    maxLength={1024}
                                    value={resetPassword}
                                    onChange={(event) => setResetPassword(event.target.value)}
                                    disabled={pendingAccountId === account.id}
                                    className="min-h-11 w-full rounded-xs border border-[#E5E5EB] bg-white px-3 text-sm text-black focus:border-[#DF2531] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DF2531] dark:border-[#242429] dark:bg-[#0C0C0D] dark:text-white"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label htmlFor={`confirm-reset-password-${account.id}`} className="block text-xs font-semibold">
                                    Konfirmasi password
                                  </label>
                                  <input
                                    id={`confirm-reset-password-${account.id}`}
                                    type="password"
                                    autoComplete="new-password"
                                    required
                                    minLength={12}
                                    maxLength={1024}
                                    value={resetPasswordConfirmation}
                                    onChange={(event) => setResetPasswordConfirmation(event.target.value)}
                                    disabled={pendingAccountId === account.id}
                                    className="min-h-11 w-full rounded-xs border border-[#E5E5EB] bg-white px-3 text-sm text-black focus:border-[#DF2531] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DF2531] dark:border-[#242429] dark:bg-[#0C0C0D] dark:text-white"
                                  />
                                </div>
                                <button
                                  type="submit"
                                  disabled={pendingAccountId === account.id}
                                  className="min-h-11 self-end rounded-xs bg-[#DF2531] px-3 text-xs font-semibold text-white hover:bg-[#C01A25] disabled:opacity-60"
                                >
                                  Simpan password
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setResetAccountId(null)}
                                  className="min-h-11 self-end rounded-xs border border-[#E5E5EB] px-3 text-xs font-semibold text-[#555555] dark:border-[#242429] dark:text-[#A0A0A5]"
                                >
                                  Batal
                                </button>
                              </form>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
              {pagination && pagination.totalPages > 1 && (
                <nav aria-label="Halaman daftar akun admin" className="flex items-center justify-between border-t border-[#E5E5EB] p-4 dark:border-[#242429]">
                  <button
                    type="button"
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    disabled={page <= 1 || isLoading}
                    className="min-h-11 rounded-xs border border-[#E5E5EB] px-4 text-sm font-semibold disabled:opacity-50 dark:border-[#242429]"
                  >
                    Sebelumnya
                  </button>
                  <span className="text-sm text-[#77777D]">
                    {pagination.page} / {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPage((current) => Math.min(pagination.totalPages, current + 1))}
                    disabled={page >= pagination.totalPages || isLoading}
                    className="min-h-11 rounded-xs border border-[#E5E5EB] px-4 text-sm font-semibold disabled:opacity-50 dark:border-[#242429]"
                  >
                    Berikutnya
                  </button>
                </nav>
              )}
            </>
          )}
        </section>
      </div>
    </AdminLayout>
  );
};
