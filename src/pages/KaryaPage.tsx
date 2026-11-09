import React, { useState, useMemo } from 'react';
import { Search, BookOpen, Bookmark, ArrowUpDown } from 'lucide-react';
import { usePublications } from '../context/PublicationContext';
import { PublicationCard } from '../components/PublicationCard';

type SortOption = 'newest' | 'title-asc';

export const KaryaPage: React.FC = () => {
  const { works } = usePublications();
  const [searchQuery, setSearchQuery] = useState('');
  const [showOnlySaved, setShowOnlySaved] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  // Load saved IDs
  const savedIds: string[] = useMemo(() => {
    try {
      const saved = localStorage.getItem('mm_saved_publications');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }, [showOnlySaved]);

  const filteredWorks = useMemo(() => {
    let result = works.filter((item) => {
      const matchSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.theme?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);

      const matchSaved = !showOnlySaved || savedIds.includes(item.id);

      return matchSearch && matchSaved;
    });

    // Sorting
    result = [...result].sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.published_at || '').getTime() - new Date(a.published_at || '').getTime();
      }
      if (sortBy === 'title-asc') {
        return a.title.localeCompare(b.title);
      }
      return 0;
    });

    return result;
  }, [works, searchQuery, showOnlySaved, savedIds, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16 space-y-10 pb-24">
      
      {/* Header & Page Lead */}
      <div className="max-w-3xl space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#DF2531] font-mono">
          <span>Katalog Publikasi Santri</span>
          <span aria-hidden="true">·</span>
          <span>Karya Digital Santri</span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-black dark:text-white leading-tight">
          Karya Digital Santri
        </h1>

        <p className="text-sm sm:text-base leading-relaxed text-[#555555] dark:text-[#A0A0A5]">
          Kumpulan naskah pemikiran, risalah adab, dan catatan reflektif karya para santri. Seluruh naskah disajikan dalam format dokumen digital lengkap dengan reader terintegrasi.
        </p>
      </div>

      {/* Filter, Search & Sorting Controls */}
      <div className="pt-4 border-t border-[#E5E5EB] dark:border-[#242429] space-y-4">
        
        {/* Top bar: Publication label & Saved toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-medium text-[#555555] dark:text-[#A0A0A5]">
            Karya yang diterbitkan
          </div>

          {/* Saved Publications Toggle */}
          <button
            onClick={() => setShowOnlySaved(!showOnlySaved)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xs border transition-colors ${
              showOnlySaved
                ? 'bg-[#DF2531] text-white border-[#DF2531] font-semibold'
                : 'bg-white dark:bg-[#121214] border-[#E5E5EB] dark:border-[#242429] text-[#555555] dark:text-[#A0A0A5] hover:text-[#DF2531]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Tersimpan ({savedIds.length})</span>
          </button>
        </div>

        {/* Bottom bar: Search & Sort Dropdown */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#77777D] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari judul atau tema karya..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-white dark:bg-[#121214] border border-[#E5E5EB] dark:border-[#242429] rounded-xs text-black dark:text-white placeholder:text-[#888890] focus:outline-none focus:border-[#DF2531]"
            />
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-2 text-xs text-[#77777D] self-end sm:self-auto">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#DF2531]" />
            <span>Urutkan:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-white dark:bg-[#121214] border border-[#E5E5EB] dark:border-[#242429] rounded-xs px-2.5 py-1.5 text-xs text-black dark:text-white focus:outline-none focus:border-[#DF2531]"
            >
              <option value="newest">Terbaru</option>
              <option value="title-asc">Judul (A-Z)</option>
            </select>
          </div>
        </div>

      </div>

      {/* Karya Grid or Empty State */}
      {filteredWorks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredWorks.map((work) => (
            <PublicationCard key={work.id} publication={work} layout="standard" />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center border border-dashed border-[#DF2531]/40 rounded-xs p-8 space-y-3 bg-[#F6F6F8] dark:bg-[#0D0D0E]">
          <BookOpen className="w-8 h-8 text-[#DF2531] mx-auto" />
          <h3 className="font-display text-lg font-bold text-black dark:text-white">
            {works.length === 0 
              ? 'Karya digital akan hadir di sini' 
              : showOnlySaved 
              ? 'Belum Ada Naskah yang Ditandai Tersimpan'
              : 'Tidak Ada Karya yang Sesuai'}
          </h3>
          <p className="text-xs text-[#77777D] max-w-sm mx-auto">
            {works.length === 0 
            ? 'Katalog ini menampilkan karya yang telah terbit.'
              : showOnlySaved
              ? 'Klik ikon bookmark pada kartu publikasi untuk menyimpannya ke daftar bacaan pribadi Anda.'
              : `Tidak ditemukan naskah dengan kata kunci "${searchQuery}" pada katalog.`
            }
          </p>
          {(works.length > 0 || showOnlySaved) && (
            <button
              onClick={() => {
                setSearchQuery('');
                setShowOnlySaved(false);
              }}
              className="mt-2 text-xs font-semibold text-[#DF2531] underline cursor-pointer"
            >
              Tampilkan Semua Naskah
            </button>
          )}
        </div>
      )}

      {/* Quiet Footer Counter */}
      <div className="pt-8 border-t border-[#E5E5EB] dark:border-[#242429] text-xs text-[#77777D] flex justify-between items-center font-mono">
        <span>Menampilkan {filteredWorks.length} dari {works.length} naskah katalog</span>
      </div>

    </div>
  );
};
