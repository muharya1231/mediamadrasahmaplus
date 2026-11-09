import React from 'react';
import { ArrowRight, BookOpen, Check, ClipboardCheck, PenLine } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface EditorialCounts {
  review: number;
  editing: number;
  published: number;
}

interface EditorialFlowProps {
  mode?: 'public' | 'admin';
  counts?: EditorialCounts;
}

const stages = [
  {
    key: 'review',
    label: 'Kurasi naskah',
    description: 'Redaksi meninjau naskah yang masuk.',
    publicDescription: 'Setiap naskah ditinjau sebelum masuk tahap penyuntingan.',
    icon: ClipboardCheck,
  },
  {
    key: 'editing',
    label: 'Penyuntingan',
    description: 'Naskah disiapkan untuk dibaca.',
    publicDescription: 'Naskah terpilih disunting dan ditata untuk pembaca.',
    icon: PenLine,
  },
  {
    key: 'published',
    label: 'Terbit',
    description: 'Karya tersedia di katalog publik.',
    publicDescription: 'Terbitan dapat dibaca melalui katalog karya dan majalah.',
    icon: BookOpen,
  },
] as const;

export const EditorialFlow: React.FC<EditorialFlowProps> = ({ mode = 'public', counts: adminCounts }) => {
  const counts = mode === 'admin' ? adminCounts ?? null : null;

  return (
    <section className="mx-auto max-w-7xl px-6" aria-labelledby="editorial-flow-title">
      <div className="border-t border-[#E5E5EB] pt-12 dark:border-[#242429]">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#DF2531]">
            {mode === 'admin' ? 'Pantau tahapan kerja' : 'Dari naskah hingga pembaca'}
          </p>
          <h2 id="editorial-flow-title" className="mt-2 font-display text-2xl font-bold text-black dark:text-white sm:text-3xl">
            {mode === 'admin' ? 'Alur editorial' : 'Alur penerbitan'}
          </h2>
          {mode === 'admin' && (
            <p className="mt-2 text-sm leading-relaxed text-[#555555] dark:text-[#A0A0A5]">
              Pilih tahap untuk melihat publikasi yang perlu ditangani.
            </p>
          )}
        </div>

        {mode === 'admin' && !counts ? (
          <p role="status" className="text-sm text-[#77777D]">Memuat progres penerbitan…</p>
        ) : (
          <ol className="grid gap-3 md:grid-cols-3">
            {stages.map(({ key, label, description, publicDescription, icon: Icon }, index) => (
              <li
                key={key}
                className="group relative flex min-h-44 flex-col justify-between border border-[#E5E5EB] bg-white p-5 transition-colors hover:border-[#DF2531]/60 dark:border-[#242429] dark:bg-[#0D0D0E]"
              >
                {mode === 'admin' ? (
                  <Link
                    to={`/admin/publications?stage=${key}`}
                    aria-label={`Lihat publikasi tahap ${label}: ${counts?.[key] ?? 0}`}
                    className="flex min-h-40 flex-col justify-between rounded-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF2531]"
                  >
                    <StageContent
                      count={counts?.[key]}
                      description={description}
                      index={index}
                      label={label}
                      icon={Icon}
                    />
                  </Link>
                ) : (
                  <StageContent
                    description={publicDescription}
                    index={index}
                    label={label}
                    icon={Icon}
                  />
                )}
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
};

interface StageContentProps {
  count?: number;
  description: string;
  icon: typeof ClipboardCheck;
  index: number;
  label: string;
}

const StageContent: React.FC<StageContentProps> = ({ count, description, icon: Icon, index, label }) => (
  <>
    <div className="flex items-start justify-between gap-4">
      <span className="flex h-10 w-10 items-center justify-center bg-[#DF2531]/10 text-[#DF2531]">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      {index < stages.length - 1 && (
        <ArrowRight className="mt-3 hidden h-4 w-4 text-[#A0A0A5] md:block" aria-hidden="true" />
      )}
      {label === 'Terbit' && count !== undefined && count > 0 && (
        <Check className="mt-2 h-4 w-4 text-[#DF2531]" aria-hidden="true" />
      )}
    </div>
    <div>
      <h3 className="font-display text-lg font-bold text-black dark:text-white">{label}</h3>
      <p className="mt-1 text-sm leading-relaxed text-[#555555] dark:text-[#A0A0A5]">
        {description}
      </p>
      {count !== undefined && (
        <p className="mt-3 text-xs font-medium text-[#DF2531]">{count} publikasi</p>
      )}
    </div>
  </>
);
