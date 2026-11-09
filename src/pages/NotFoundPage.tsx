import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookX } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-6 py-20 text-center">
      <div className="max-w-md space-y-5">
        <div className="w-12 h-12 rounded-sm bg-[#14382B]/10 dark:bg-[#B48C48]/15 text-[#14382B] dark:text-[#C79E57] flex items-center justify-center mx-auto">
          <BookX className="w-6 h-6 stroke-[1.5]" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-mono uppercase tracking-widest text-[#78716C]">
            Galat 404 · Halaman Tidak Ditemukan
          </span>
          <h1 className="font-serif text-3xl font-bold text-[#14382B] dark:text-[#FAF8F5]">
            Lembaran yang Dicari Tidak Ada
          </h1>
          <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#9EA29F] leading-relaxed">
            Halaman atau publikasi yang Anda tuju mungkin telah dipindahkan, berganti judul, atau tautan yang dimasukkan keliru.
          </p>
        </div>

        <div className="pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#FAF8F5] bg-[#14382B] hover:bg-[#0F291E] dark:bg-[#2B5E4B] rounded-sm transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda Media Madrasah</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
