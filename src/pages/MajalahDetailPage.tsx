import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { usePublications } from '../context/PublicationContext';
import { PDFReader } from '../components/PDFReader';

export const MajalahDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { getPublicationBySlug } = usePublications();

  const publication = slug ? getPublicationBySlug(slug) : undefined;

  if (!publication || publication.status !== 'published') {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20 text-center space-y-4">
        <h2 className="font-display text-2xl font-bold text-black dark:text-white">
          Edisi Majalah Tidak Ditemukan
        </h2>
        <p className="text-xs text-[#77777D]">
          Edisi majalah yang Anda cari belum diterbitkan atau tautan telah dipindahkan.
        </p>
        <Link
          to="/majalah"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#DF2531] text-white rounded-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Arsip Majalah</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-12 pb-24">
      
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-[#77777D] font-mono">
        <Link to="/" className="hover:text-[#DF2531]">
          Beranda
        </Link>
        <span aria-hidden="true">/</span>
        <Link to="/majalah" className="hover:text-[#DF2531]">
          Arsip Majalah
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-black dark:text-white truncate max-w-xs font-medium">
          {publication.title}
        </span>
      </nav>

      {/* Title & Metadata */}
      <div className="space-y-4 border-b border-[#E5E5EB] dark:border-[#242429] pb-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#77777D]">
          <span className="font-semibold text-[#DF2531]">
            Edisi Majalah Cetak
          </span>
          <span aria-hidden="true">·</span>
          {publication.semester && (
            <>
              <span>{publication.semester}</span>
              <span aria-hidden="true">·</span>
            </>
          )}
        </div>

        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-black dark:text-white leading-tight">
          {publication.title}
        </h1>

        {publication.theme && (
          <p className="text-sm sm:text-base font-semibold text-[#DF2531]">
            Tema Utama: {publication.theme}
          </p>
        )}

        <p className="text-sm sm:text-base leading-relaxed text-[#555555] dark:text-[#A0A0A5] max-w-3xl">
          {publication.description}
        </p>
      </div>

      {/* Publication reader */}
      <section className="space-y-4">
        <div className="flex items-center justify-between text-xs text-[#77777D]">
          <span className="font-semibold text-black dark:text-white">
            Penampil Dokumen Digital (Edisi Majalah Lengkap)
          </span>
          <span className="font-mono">Baca atau unduh edisi</span>
        </div>

        <PDFReader publication={publication} />
      </section>

      {/* Back to archive link */}
      <div className="pt-8 border-t border-[#E5E5EB] dark:border-[#242429] flex items-center justify-between">
        <Link
          to="/majalah"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#DF2531] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Seluruh Arsip Majalah</span>
        </Link>
      </div>

    </div>
  );
};
