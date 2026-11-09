import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowUpRight, Bookmark, Share2, Check } from 'lucide-react';
import { Publication } from '../types';

interface PublicationCardProps {
  publication: Publication;
  layout?: 'standard' | 'featured' | 'compact';
}

export const PublicationCard: React.FC<PublicationCardProps> = ({ 
  publication, 
  layout = 'standard' 
}) => {
  const isMagazine = publication.publication_type === 'magazine_issue';
  const detailUrl = isMagazine ? `/majalah/${publication.slug}` : `/karya/${publication.slug}`;

  const [isSaved, setIsSaved] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('mm_saved_publications');
      if (saved) {
        const ids: string[] = JSON.parse(saved);
        return ids.includes(publication.id);
      }
    } catch {
      // fallback
    }
    return false;
  });

  const [copied, setCopied] = useState<boolean>(false);

  const toggleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const saved = localStorage.getItem('mm_saved_publications');
      let ids: string[] = saved ? JSON.parse(saved) : [];
      if (ids.includes(publication.id)) {
        ids = ids.filter(id => id !== publication.id);
        setIsSaved(false);
      } else {
        ids.push(publication.id);
        setIsSaved(true);
      }
      localStorage.setItem('mm_saved_publications', JSON.stringify(ids));
    } catch {
      setIsSaved(!isSaved);
    }
  };

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}${detailUrl}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Use stored publication metadata until a real cover-image field is available.
  const CoverPlaceholder = ({ heightClass = 'h-full min-h-[220px]' }: { heightClass?: string }) => (
    <div className={`w-full ${heightClass} bg-[#F6F6F8] dark:bg-[#121214] border border-[#E5E5EB] dark:border-[#242429] rounded-xs flex flex-col items-center justify-center p-6 text-center relative overflow-hidden group-hover:border-[#DF2531]/50 transition-colors`}>
      {/* Top red accent line from user palette */}
      <div className="absolute top-0 inset-x-0 h-1 bg-[#DF2531]" />
      
      <div className="w-12 h-12 rounded-xs bg-white dark:bg-[#1C1C20] border border-[#E5E5EB] dark:border-[#2E2E35] flex items-center justify-center text-[#DF2531] mb-3 shadow-xs">
        <FileText className="w-6 h-6 stroke-[1.5]" />
      </div>

      <div className="text-xs font-semibold text-black dark:text-white uppercase tracking-wider font-display">
        {isMagazine ? 'Edisi Majalah' : 'Karya Digital'}
      </div>
      <div className="mt-1 line-clamp-2 max-w-full font-display text-sm font-bold text-black dark:text-white">
        {publication.title}
      </div>
      {/* Floating Save & Share buttons */}
      <div className="absolute top-3 right-3 flex items-center gap-1">
        <button
          onClick={handleShare}
          className="p-1.5 rounded-xs bg-white/90 dark:bg-[#1A1A1E]/90 border border-[#E5E5EB] dark:border-[#2E2E35] text-stone-600 dark:text-stone-300 hover:text-[#DF2531] transition-colors shadow-xs"
          title="Salin Tautan Publikasi"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#DF2531]" /> : <Share2 className="w-3.5 h-3.5" />}
        </button>
        <button
          onClick={toggleSave}
          className={`p-1.5 rounded-xs border shadow-xs transition-colors ${
            isSaved
              ? 'bg-[#DF2531] text-white border-[#DF2531]'
              : 'bg-white/90 dark:bg-[#1A1A1E]/90 border-[#E5E5EB] dark:border-[#2E2E35] text-stone-600 dark:text-stone-300 hover:text-[#DF2531]'
          }`}
          title={isSaved ? 'Hapus dari Tersimpan' : 'Simpan untuk Dibaca Nanti'}
        >
          <Bookmark className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );

  if (layout === 'featured') {
    return (
      <article className="group bg-white dark:bg-[#0D0D0E] border border-[#E5E5EB] dark:border-[#242429] rounded-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-0 hover:border-[#DF2531]/50 transition-all">
        {/* Publication cover uses metadata instead of a simulated PDF preview. */}
        <div className="lg:col-span-5 bg-[#F6F6F8] dark:bg-[#080809] p-6 lg:p-8 flex items-center justify-center">
          <CoverPlaceholder heightClass="h-full min-h-[280px]" />
        </div>

        {/* Content Details */}
        <div className="lg:col-span-7 p-8 lg:p-10 flex flex-col justify-between">
          <div className="space-y-4">
            
            {/* Zero-Pill Metadata */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#77777D] dark:text-[#9999A0]">
              <span className="font-semibold text-[#DF2531]">
                {isMagazine ? 'Edisi Majalah Cetak' : 'Karya Digital Santri'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{publication.semester || 'Semester'}</span>
              <span aria-hidden="true">·</span>

            </div>

            {/* Title */}
            <h3 className="font-display text-2xl lg:text-3xl font-bold text-black dark:text-white leading-tight group-hover:text-[#DF2531] transition-colors">
              <Link to={detailUrl}>
                {publication.title}
              </Link>
            </h3>

            {/* Subtitle / Theme */}
            {publication.theme && (
              <p className="text-sm font-medium text-[#444444] dark:text-[#CCCCCC] italic">
                Tema: {publication.theme}
              </p>
            )}

            {/* Description */}
            <p className="text-sm leading-relaxed text-[#666666] dark:text-[#9999A0] line-clamp-3">
              {publication.description}
            </p>

          </div>

          {/* Action Row */}
          <div className="pt-6 mt-6 border-t border-[#E5E5EB] dark:border-[#242429] flex items-center justify-between">
            <span className="text-xs text-[#77777D] flex items-center gap-1.5">
              <span>Terbitan Media Madrasah</span>
              {isSaved && <span className="text-[#DF2531] font-semibold">· Tersimpan</span>}
            </span>
            <Link
              to={detailUrl}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#DF2531] hover:bg-[#C01A25] rounded-xs transition-colors shadow-sm"
            >
              <span>{isMagazine ? 'Baca edisi' : 'Baca karya'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  // Standard Card Layout
  return (
    <article className="group bg-white dark:bg-[#0D0D0E] border border-[#E5E5EB] dark:border-[#242429] rounded-sm overflow-hidden flex flex-col justify-between hover:border-[#DF2531]/50 transition-all">
      {/* Top Placeholder Slot */}
      <div className="p-4 bg-[#F6F6F8] dark:bg-[#080809]">
        <CoverPlaceholder heightClass="h-48" />
      </div>

      {/* Body Details */}
      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2.5">
          {/* Zero-Pill unboxed metadata */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#77777D] dark:text-[#9999A0]">
            <span className="font-semibold text-[#DF2531]">
              {isMagazine ? 'Edisi Majalah' : 'Karya Digital'}
            </span>
            <span aria-hidden="true">·</span>
          </div>

          <h3 className="font-display text-lg font-bold text-black dark:text-white leading-snug group-hover:text-[#DF2531] transition-colors">
            <Link to={detailUrl}>
              {publication.title}
            </Link>
          </h3>

          <p className="text-xs leading-relaxed text-[#666666] dark:text-[#9999A0] line-clamp-2">
            {publication.description}
          </p>
        </div>

        {/* Footer info & CTA */}
        <div className="pt-4 border-t border-[#E5E5EB] dark:border-[#242429] flex items-center justify-between text-xs">
          <span className="text-[#77777D] truncate max-w-[140px]">
            {publication.semester || 'Media Madrasah'}
          </span>
          <Link
            to={detailUrl}
            className="inline-flex items-center gap-1 font-semibold text-[#DF2531] hover:underline"
          >
            <span>{isMagazine ? 'Baca edisi' : 'Baca karya'}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
};
