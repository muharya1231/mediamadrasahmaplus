import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Feather, Compass, ArrowRight } from 'lucide-react';
import { EditorialFlow } from '../components/EditorialFlow';

export const AboutPage: React.FC = () => {
  return (
    <div className="pb-24 space-y-16 lg:space-y-24">
      
      {/* 1. Header / Intro */}
      <section className="pt-10 sm:pt-16 max-w-4xl mx-auto px-6 text-center space-y-6">
        <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#DF2531] font-mono">
          <span>Tentang Media Madrasah</span>
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-bold text-black dark:text-white leading-tight text-balance">
          Membaca Dan Berkarya: Platform Publikasi Digital Santri
        </h1>

        <p className="font-display text-lg sm:text-xl text-[#DF2531] font-semibold">
          “Menjadikan tulisan sebagai sarana dakwah serta ajakan kepada generasi muda bahwa Islam juga dapat disebarkan melalui karya tulis.”
        </p>
      </section>

      {/* 2. Primary Narrative & Identity */}
      <section className="max-w-4xl mx-auto px-6">
        <div className="space-y-6 text-base sm:text-lg leading-relaxed text-[#333333] dark:text-[#CCCCCC]">
          
          <p>
            <span className="font-semibold text-[#DF2531]">Media Madrasah</span> adalah platform publikasi digital yang dikelola tim santri. Majalah dan karya tulis menjadi sarana berbagi gagasan serta mengajak generasi muda untuk berkarya.
          </p>

          <p>
            Website ini menjadi rumah digital bagi katalog karya santri dan arsip edisi majalah yang dapat dibaca publik tanpa registrasi.
          </p>

        </div>
      </section>

      <EditorialFlow />

      {/* 4. Tiga Pilar Nilai Utama */}
      <section className="max-w-6xl mx-auto px-6">
        <div className="border-t border-[#E5E5EB] dark:border-[#242429] pt-12">
          
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-black dark:text-white">
              Prinsip dan Komitmen Publikasi
            </h2>
            <p className="text-xs text-[#77777D]">
              Nilai fundamental dalam menyebarkan gagasan bermanfaat melalui tulisan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            <div className="p-6 bg-white dark:bg-[#0D0D0E] border border-[#E5E5EB] dark:border-[#242429] rounded-sm space-y-3">
              <div className="w-10 h-10 rounded-xs bg-[#DF2531]/10 text-[#DF2531] flex items-center justify-center">
                <Feather className="w-5 h-5" />
              </div>
              <h4 className="font-display text-lg font-bold text-black dark:text-white">
                Dakwah Melalui Tulisan
              </h4>
              <p className="text-xs leading-relaxed text-[#555555] dark:text-[#A0A0A5]">
                Menyebarkan pemikiran dan ajakan kebaikan lewat bahasa yang jernih, santun, dan dapat menjangkau generasi muda.
              </p>
            </div>

            <div className="p-6 bg-white dark:bg-[#0D0D0E] border border-[#E5E5EB] dark:border-[#242429] rounded-sm space-y-3">
              <div className="w-10 h-10 rounded-xs bg-[#DF2531]/10 text-[#DF2531] flex items-center justify-center">
                <Compass className="w-5 h-5" />
              </div>
              <h4 className="font-display text-lg font-bold text-black dark:text-white">
                Tema yang Relevan
              </h4>
              <p className="text-xs leading-relaxed text-[#555555] dark:text-[#A0A0A5]">
                Setiap terbitan mengangkat gagasan yang dekat dengan kehidupan, keilmuan, dan masyarakat.
              </p>
            </div>

            <div className="p-6 bg-white dark:bg-[#0D0D0E] border border-[#E5E5EB] dark:border-[#242429] rounded-sm space-y-3">
              <div className="w-10 h-10 rounded-xs bg-[#DF2531]/10 text-[#DF2531] flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <h4 className="font-display text-lg font-bold text-black dark:text-white">
                Akses Terbuka & Bebas
              </h4>
              <p className="text-xs leading-relaxed text-[#555555] dark:text-[#A0A0A5]">
                Seluruh karya yang diterbitkan dapat dibaca tanpa biaya dan tanpa akun pengguna, mendorong budaya literasi.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 5. Bottom Invitation */}
      <section className="max-w-4xl mx-auto px-6 text-center pt-8">
        <div className="p-8 border border-[#E5E5EB] dark:border-[#242429] bg-white dark:bg-[#0D0D0E] rounded-sm space-y-4">
          <h3 className="font-display text-2xl font-bold text-black dark:text-white">
            Ingin Menjelajahi Naskah Publikasi?
          </h3>
          <p className="text-xs sm:text-sm text-[#555555] dark:text-[#A0A0A5] max-w-md mx-auto">
            Buka katalog karya digital santri atau lihat arsip edisi semester majalah.
          </p>
          <div className="pt-2 flex justify-center gap-4">
            <Link
              to="/karya"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#DF2531] hover:bg-[#C01A25] rounded-xs"
            >
              <span>Katalog Karya Digital</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
};
