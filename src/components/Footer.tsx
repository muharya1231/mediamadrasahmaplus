import React from 'react';
import { Link } from 'react-router-dom';
import { openCookiePreferences } from './CookieNotice';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#E5E5EB] dark:border-[#242429] bg-[#F6F6F8] dark:bg-[#080809] text-[#555555] dark:text-[#9999A0] transition-colors">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-16">
          
          {/* Brand Identity & Core Message */}
          <div className="md:col-span-6 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/logo.svg"
                alt=""
                aria-hidden="true"
                className="h-8 w-10 shrink-0 rounded-xs object-contain"
              />
              <span className="font-display text-xl font-bold tracking-tight text-black dark:text-white">
                Media Madrasah
              </span>
            </div>
            
            <p className="font-display font-semibold text-base text-[#DF2531]">
              “Membaca Dan Berkarya”
            </p>
            
            <p className="text-sm leading-relaxed text-[#666666] dark:text-[#888890] max-w-md">
              Platform publikasi digital untuk membaca, menulis, berkarya, dan menyebarkan gagasan bermanfaat.
            </p>
          </div>

          {/* Navigasi Publik */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold tracking-wider uppercase text-black dark:text-white">
              Navigasi Halaman
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-[#DF2531] transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#DF2531] transition-colors">
                  Tentang Media Madrasah
                </Link>
              </li>
              <li>
                <Link to="/karya" className="hover:text-[#DF2531] transition-colors">
                  Katalog Karya Digital
                </Link>
              </li>
              <li>
                <Link to="/majalah" className="hover:text-[#DF2531] transition-colors">
                  Arsip Edisi Majalah
                </Link>
              </li>
            </ul>
          </div>

          {/* Informasi Pembaca */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold tracking-wider uppercase text-black dark:text-white">
              Untuk Pembaca
            </h4>
            <p className="text-xs leading-relaxed text-[#666666] dark:text-[#888890]">
              Karya dan edisi yang terbit dapat dibaca tanpa membuat akun.
            </p>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-[#E5E5EB] dark:border-[#242429] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#77777D]">
          <div>
            © {new Date().getFullYear()} Media Madrasah. Membaca Dan Berkarya.
          </div>
          <button
            type="button"
            onClick={openCookiePreferences}
            className="min-h-11 px-2 text-sm font-medium text-[#555555] underline underline-offset-4 transition-colors hover:text-[#DF2531] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF2531] dark:text-[#A0A0A5]"
          >
            Pilihan cookie
          </button>
        </div>

      </div>
    </footer>
  );
};
