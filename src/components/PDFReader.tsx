import React, { useEffect, useState } from 'react';
import { AlertCircle, Download, FileText, Loader2, RefreshCw } from 'lucide-react';
import { apiRequest, ApiClientError } from '../lib/api';
import { Publication } from '../types';

interface PDFReaderProps {
  publication: Publication;
}

interface SignedFileUrl {
  url: string;
  expiresAt: string;
}

export const PDFReader: React.FC<PDFReaderProps> = ({ publication }) => {
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setLoadError(null);
    setFileUrl(null);

    apiRequest<SignedFileUrl>(
      `/api/publications/${encodeURIComponent(publication.slug)}/file-url`,
    )
      .then(({ url }) => {
        if (active) setFileUrl(url);
      })
    .catch((error: unknown) => {
        if (active) {
        setLoadError(
          error instanceof ApiClientError && error.code === 'file_not_found'
            ? 'Berkas PDF publikasi ini sudah tidak tersedia. Hubungi pengelola untuk memperbarui dokumen.'
            : 'Dokumen tidak dapat dibuka saat ini.',
        );
      }
    })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [publication.slug, refreshVersion]);

  return (
    <section className="overflow-hidden rounded-sm border border-[#242429] bg-[#0C0C0D] text-white shadow-lg">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242429] bg-black px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="rounded-xs bg-[#DF2531] p-1.5">
            <FileText className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold">{publication.title}</div>
            <div className="text-[11px] text-[#888890]">
              Dokumen publikasi
            </div>
          </div>
        </div>
        {fileUrl && (
          <a
            href={fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xs bg-[#DF2531] px-3 py-2 text-xs font-semibold text-white hover:bg-[#C01A25]"
          >
            <Download className="h-3.5 w-3.5" />
            Buka / Unduh Dokumen
          </a>
        )}
      </header>

      {isLoading ? (
        <div className="flex min-h-[480px] items-center justify-center gap-2 text-sm text-[#A0A0A5]">
          <Loader2 className="h-5 w-5 animate-spin" />
          Memuat dokumen...
        </div>
      ) : loadError ? (
        <div role="alert" className="flex min-h-[320px] flex-col items-center justify-center gap-4 p-6 text-center">
          <AlertCircle className="h-7 w-7 text-[#DF2531]" />
          <p className="max-w-md text-sm text-[#D0D0D6]">{loadError}</p>
          <button
            type="button"
            onClick={() => setRefreshVersion((version) => version + 1)}
            className="inline-flex items-center gap-2 rounded-xs border border-[#3A3A40] px-3 py-2 text-xs hover:border-[#DF2531]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Muat ulang
          </button>
        </div>
      ) : fileUrl ? (
        <iframe
          key={fileUrl}
          src={fileUrl}
          title={`Dokumen ${publication.title}`}
          className="h-[75vh] min-h-[480px] w-full bg-[#242429]"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      ) : null}
    </section>
  );
};
