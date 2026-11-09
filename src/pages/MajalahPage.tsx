import React, { useState, useMemo } from 'react';
import { Archive, BookMarked, Search, LayoutGrid, List } from 'lucide-react';
import { usePublications } from '../context/PublicationContext';
import { PublicationCard } from '../components/PublicationCard';

export const MajalahPage: React.FC = () => {
  const { magazines } = usePublications();
  const [searchQuery, setSearchQuery] = useState('');
  const [viewLayout, setViewLayout] = useState<'featured' | 'grid'>('featured');

  const filteredMagazines = useMemo(() => {
    return magazines.filter(mag => 
      mag.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (mag.theme && mag.theme.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (mag.semester && mag.semester.toLowerCase().includes(searchQuery.toLowerCase())) ||
      mag.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [magazines, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16 space-y-10 pb-24">
      
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#DF2531] font-mono">
          <span>Arsip Berkala Pesantren</span>
          <span aria-hidden="true">·</span>
          <span>Edisi Majalah Cetak</span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-black dark:text-white leading-tight">
          Arsip Edisi Majalah Media Madrasah
        </h1>

        <p className="text-sm sm:text-base leading-relaxed text-[#555555] dark:text-[#A0A0A5]">
          Dokumentasi berkala terbitan majalah Media Madrasah setiap semester. Setiap edisi merekam diskursus penting seputar tradisi keilmuan Islam, dinamika sosial santri, dan tantangan peradaban masa depan.
        </p>
      </div>

      {/* Filter & View Switcher */}
      <div className="pt-4 border-t border-[#E5E5EB] dark:border-[#242429] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#77777D] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari edisi, semester, atau tema majalah..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-white dark:bg-[#121214] border border-[#E5E5EB] dark:border-[#242429] rounded-xs text-black dark:text-white placeholder:text-[#888890] focus:outline-none focus:border-[#DF2531]"
          />
        </div>

        {/* View Switcher */}
        {magazines.length > 0 && (
          <div className="flex items-center gap-1 bg-[#F6F6F8] dark:bg-[#121214] p-1 rounded-xs border border-[#E5E5EB] dark:border-[#242429] self-end sm:self-auto">
            <button
              onClick={() => setViewLayout('featured')}
              className={`p-1.5 rounded-xs transition-colors ${
                viewLayout === 'featured'
                  ? 'bg-[#DF2531] text-white shadow-xs'
                  : 'text-stone-400 hover:text-black dark:hover:text-white'
              }`}
              title="Tampilan Sorotan Lengkap"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewLayout('grid')}
              className={`p-1.5 rounded-xs transition-colors ${
                viewLayout === 'grid'
                  ? 'bg-[#DF2531] text-white shadow-xs'
                  : 'text-stone-400 hover:text-black dark:hover:text-white'
              }`}
              title="Tampilan Kotak Grid"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Issues List */}
      <div className="space-y-10">
        {filteredMagazines.length > 0 ? (
          viewLayout === 'featured' ? (
            <div className="space-y-10">
              {filteredMagazines.map((mag, idx) => (
                <div key={mag.id} className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#DF2531] font-mono">
                    <Archive className="w-3.5 h-3.5" />
                    <span>EDISI SEMESTER #{idx + 1}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#77777D]">{mag.semester}</span>
                  </div>
                  <PublicationCard publication={mag} layout="featured" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredMagazines.map((mag) => (
                <PublicationCard key={mag.id} publication={mag} layout="standard" />
              ))}
            </div>
          )
        ) : (
          <div className="py-20 text-center border border-dashed border-[#DF2531]/40 rounded-xs p-8 space-y-3 bg-[#F6F6F8] dark:bg-[#0D0D0E]">
            <BookMarked className="w-8 h-8 text-[#DF2531] mx-auto" />
            <h3 className="font-display text-lg font-bold text-black dark:text-white">
              {magazines.length === 0 ? 'Belum ada edisi majalah' : 'Tidak ada edisi yang sesuai'}
            </h3>
            <p className="text-xs text-[#77777D] max-w-sm mx-auto">
              {magazines.length === 0
                ? 'Edisi yang telah terbit akan tersedia di arsip ini.'
                : `Tidak ditemukan edisi majalah yang cocok dengan pencarian "${searchQuery}".`}
            </p>
            {magazines.length > 0 && (
              <button
                onClick={() => setSearchQuery('')}
                className="mt-2 text-xs font-semibold text-[#DF2531] underline cursor-pointer"
              >
                Reset Pencarian
              </button>
            )}
          </div>
        )}
      </div>

    </div>
  );
};
