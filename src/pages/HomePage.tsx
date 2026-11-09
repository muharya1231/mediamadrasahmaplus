import React from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, 
  BookOpen, 
  Feather, 
  ChevronRight, 
  FileText,
} from 'lucide-react';
import { usePublications } from '../context/PublicationContext';
import { PublicationCard } from '../components/PublicationCard';
import { EditorialFlow } from '../components/EditorialFlow';

export const HomePage: React.FC = () => {
  const { works, magazines } = usePublications();

  const latestMagazine = magazines[0];
  const featuredWorks = works.slice(0, 3);

  return (
    <div className="space-y-20 lg:space-y-28 pb-20">
      
      {/* Hero */}
      <section className="relative pt-8 sm:pt-14 pb-6 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-4xl space-y-6">
              
              {/* Quiet kicker */}
              <div className="flex items-center gap-2 text-xs font-semibold text-[#DF2531] tracking-wider uppercase font-mono">
                <span>Publikasi Digital Santri</span>
                <span aria-hidden="true">·</span>
                <span>Arsip Majalah & Karya Santri</span>
              </div>

              {/* Main Display Headline */}
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-black dark:text-white leading-[1.08] text-balance">
                Karya tulis dan majalah santri.
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-[#555555] dark:text-[#A0A0A5] max-w-2xl">
                Media Madrasah menerbitkan karya tulis dan arsip majalah untuk dibaca publik tanpa akun.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to="/karya"
                  className="inline-flex min-h-11 items-center gap-2.5 px-6 py-3 text-sm font-semibold text-white bg-[#DF2531] hover:bg-[#C01A25] rounded-xs transition-all"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Baca karya digital</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Link>

                <Link
                  to="/majalah"
                  className="inline-flex min-h-11 items-center gap-2 px-5 py-3 text-sm font-medium text-black dark:text-white border border-[#E5E5EB] dark:border-[#242429] hover:bg-[#F6F6F8] dark:hover:bg-[#161618] rounded-xs transition-colors"
                >
                  <span>Buka arsip majalah</span>
                </Link>
              </div>

              <div className="pt-5 border-t border-[#E5E5EB] dark:border-[#242429] text-sm text-[#555555] dark:text-[#A0A0A5]">
                Baca terbitan langsung di browser, tanpa membuat akun.
              </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED MAGAZINE SECTION */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="border-t border-[#E5E5EB] dark:border-[#242429] pt-12">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-semibold tracking-wider uppercase text-[#DF2531] font-mono">
                Edisi Majalah Terbaru
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-black dark:text-white mt-1">
                Arsip Edisi Majalah Media Madrasah
              </h2>
            </div>
            <Link 
              to="/majalah" 
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DF2531] hover:underline"
            >
              <span>Buka Arsip Majalah</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {latestMagazine ? (
            <PublicationCard publication={latestMagazine} layout="featured" />
          ) : (
            <div className="p-10 border border-dashed border-[#DF2531]/30 bg-[#F6F6F8] dark:bg-[#0D0D0E] rounded-xs text-center space-y-3">
              <div className="w-12 h-12 rounded-xs bg-[#DF2531]/10 text-[#DF2531] flex items-center justify-center mx-auto">
                <FileText className="w-6 h-6 stroke-[1.5]" />
              </div>
              <h3 className="font-display font-bold text-lg text-black dark:text-white">
                Belum ada edisi majalah
              </h3>
              <p className="text-xs text-[#77777D] max-w-md mx-auto">
                Edisi yang telah terbit akan tersedia di arsip ini.
              </p>
            </div>
          )}

        </div>
      </section>

      <EditorialFlow />

      {/* 5. SECTION FILOSOFI DAKWAH DENGAN AKSEN #DF2531 */}
      <section className="bg-[#F6F6F8] dark:bg-[#0D0D0E] border-y border-[#E5E5EB] dark:border-[#242429] py-16 lg:py-20">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-8">
          
          <div className="inline-flex items-center justify-center p-3 rounded-xs bg-[#DF2531]/10 text-[#DF2531]">
            <Feather className="w-6 h-6 stroke-[1.5]" />
          </div>

          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-black dark:text-white max-w-2xl mx-auto leading-tight">
          Karya tulis untuk dibaca dan dibagikan
          </h2>

          <p className="text-sm sm:text-base leading-relaxed text-[#555555] dark:text-[#A0A0A5] max-w-2xl mx-auto">
            Melalui karya tulis yang tertata dan santun, santri menyebarkan gagasan bermanfaat ke ruang publik. Website ini menjadi wadah publikasi digital untuk majalah dan karya santri.
          </p>

          <div className="pt-2">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#DF2531] hover:underline"
            >
              <span>Pelajari Profil & Identitas Media Madrasah</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

        </div>
      </section>

      {/* 6. KATALOG KARYA DIGITAL SANTRI */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold tracking-wider uppercase text-[#DF2531] font-mono">
              Karya Tulis Santri
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-black dark:text-white mt-1">
              Katalog Publikasi Digital
            </h2>
            <p className="text-xs text-[#77777D] mt-1">
              Karya yang diterbitkan tersedia di katalog ini.
            </p>
          </div>
          <Link 
            to="/karya" 
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DF2531] hover:underline"
          >
            <span>Buka Semua Karya</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {featuredWorks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredWorks.map((work) => (
              <PublicationCard key={work.id} publication={work} layout="standard" />
            ))}
          </div>
        ) : (
          <div className="py-12 border border-dashed border-[#DF2531]/30 bg-[#F6F6F8] dark:bg-[#0D0D0E] rounded-xs text-center space-y-3 p-8">
            <div className="w-12 h-12 rounded-xs bg-[#DF2531]/10 text-[#DF2531] flex items-center justify-center mx-auto">
              <BookOpen className="w-6 h-6 stroke-[1.5]" />
            </div>
            <h3 className="font-display font-bold text-lg text-black dark:text-white">
              Karya digital akan hadir di sini
            </h3>
            <p className="text-xs text-[#77777D] max-w-md mx-auto">
              Katalog ini menampilkan karya yang telah terbit.
            </p>
          </div>
        )}
      </section>

      {/* 7. INVITATION BANNER (Black & #DF2531 from palette) */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="bg-black text-white rounded-sm p-8 sm:p-12 lg:p-14 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 border border-[#242429]">
          <div className="space-y-3 max-w-xl text-center md:text-left">
            <div className="inline-block px-2.5 py-0.5 bg-[#DF2531] text-white text-[11px] font-mono font-bold rounded-xs uppercase">
              Membaca Dan Berkarya
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Baca karya dan majalah santri
            </h3>
            <p className="text-xs sm:text-sm text-[#A0A0A5] leading-relaxed">
              Pilih karya digital atau buka arsip edisi majalah. Terbitan dapat dibaca tanpa membuat akun.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 shrink-0">
            <Link
              to="/karya"
              className="px-6 py-3 text-xs font-semibold text-white bg-[#DF2531] hover:bg-[#C01A25] rounded-xs transition-colors whitespace-nowrap shadow-sm"
            >
              Buka katalog karya
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
};
