import React, { useEffect, useState } from 'react';

const consentKey = 'mm_cookie_consent';
const preferencesEvent = 'mm:open-cookie-preferences';

type ConsentChoice = 'accepted' | 'rejected';

export const openCookiePreferences = () => {
  window.dispatchEvent(new Event(preferencesEvent));
};

export const CookieNotice: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    const showPreferences = () => {
      setStorageError(null);
      setVisible(true);
    };

    window.addEventListener(preferencesEvent, showPreferences);

    try {
      const savedChoice = window.localStorage.getItem(consentKey);
      setVisible(savedChoice !== 'accepted' && savedChoice !== 'rejected');
    } catch {
      setStorageError('Pilihan cookie tidak dapat dibaca dari penyimpanan browser.');
      setVisible(true);
    }

    return () => window.removeEventListener(preferencesEvent, showPreferences);
  }, []);

  const choose = (choice: ConsentChoice) => {
    setStorageError(null);

    try {
      window.localStorage.setItem(consentKey, choice);
      setVisible(false);
    } catch {
      setStorageError('Pilihan belum tersimpan. Periksa pengaturan penyimpanan browser, lalu coba lagi.');
    }
  };

  if (!visible) return null;

  return (
    <aside
      role="dialog"
      aria-label="Pilihan cookie"
      aria-describedby="cookie-notice-description"
      className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-3xl flex-col gap-4 border border-[#E5E5EB] bg-white p-5 text-black shadow-xl dark:border-[#242429] dark:bg-[#0D0D0E] dark:text-white sm:flex-row sm:items-center sm:justify-between"
    >
      <div>
        <h2 className="font-display text-base font-bold">Pilihan cookie</h2>
        <p id="cookie-notice-description" className="mt-1 max-w-xl text-sm leading-relaxed text-[#555555] dark:text-[#A0A0A5]">
          Cookie esensial membantu menjaga fungsi sesi. Situs ini tidak memakai cookie analitik atau iklan; pilihan Anda disimpan di browser ini.
        </p>
        {storageError && (
          <p role="alert" className="mt-2 text-xs text-red-700 dark:text-red-300">
            {storageError}
          </p>
        )}
      </div>
      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={() => choose('rejected')}
          className="min-h-11 border border-[#D0D0D5] px-4 text-sm font-semibold text-black transition-colors hover:border-[#DF2531] hover:text-[#DF2531] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF2531] dark:border-[#424249] dark:text-white"
        >
          Tolak
        </button>
        <button
          type="button"
          onClick={() => choose('accepted')}
          className="min-h-11 bg-[#DF2531] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#C01A25] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF2531]"
        >
          Terima
        </button>
      </div>
    </aside>
  );
};
