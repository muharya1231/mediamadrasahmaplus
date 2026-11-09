import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, FileText, Loader2, UploadCloud } from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { usePublications } from '../../context/PublicationContext';
import { apiRequest } from '../../lib/api';
import { uploadPdfToSignedPath } from '../../lib/supabase-storage';
import { PublicationStatus, PublicationType } from '../../types';

const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024;
const PDF_SIGNATURE = [0x25, 0x50, 0x44, 0x46, 0x2d];

interface UploadIntent {
  intentId: string;
  storagePath: string;
  uploadToken: string;
  bucket: string;
}

function isPdfSignature(bytes: Uint8Array): boolean {
  return PDF_SIGNATURE.every((byte, index) => bytes[index] === byte);
}

export const AdminUploadPage: React.FC = () => {
  const navigate = useNavigate();
  const { refreshPublications } = usePublications();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [publicationType, setPublicationType] = useState<PublicationType>('work');
  const [semester, setSemester] = useState('Semester Ganjil');
  const [theme, setTheme] = useState('');
  const [desiredStatus, setDesiredStatus] = useState<PublicationStatus>('draft');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadState, setUploadState] = useState<'idle' | 'uploading' | 'verifying' | 'success'>('idle');
  const [fileError, setFileError] = useState<string | null>(null);

  const handleFileSelect = async (file: File) => {
    setFileError(null);
    setSelectedFile(null);

    if (!file.name.toLowerCase().endsWith('.pdf') || (file.type && file.type !== 'application/pdf')) {
      setFileError('Pilih berkas PDF dengan tipe application/pdf.');
      return;
    }
    if (file.size === 0 || file.size > MAX_FILE_SIZE_BYTES) {
      setFileError('Ukuran berkas melebihi batas yang diizinkan.');
      return;
    }

    try {
      const signature = new Uint8Array(await file.slice(0, PDF_SIGNATURE.length).arrayBuffer());
      if (!isPdfSignature(signature)) {
        setFileError('Isi berkas tidak memiliki tanda tangan PDF yang valid.');
        return;
      }
    } catch {
      setFileError('Berkas tidak dapat dibaca. Silakan pilih ulang.');
      return;
    }

    setSelectedFile(file);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFileError(null);

    if (!selectedFile) {
      setFileError('Pilih berkas PDF sebelum mengunggah.');
      return;
    }

    setUploadState('uploading');
    try {
      const intent = await apiRequest<UploadIntent>('/api/admin/uploads', {
        method: 'POST',
        body: JSON.stringify({
          title,
          description,
          publicationType,
          semester: semester || null,
          theme: theme || null,
          originalFilename: selectedFile.name,
          mimeType: 'application/pdf',
          fileSizeBytes: selectedFile.size,
          desiredStatus,
        }),
      });

      await uploadPdfToSignedPath(
        intent.bucket,
        intent.storagePath,
        intent.uploadToken,
        selectedFile,
      );

      setUploadState('verifying');
      await apiRequest(`/api/admin/uploads/${encodeURIComponent(intent.intentId)}/complete`, {
        method: 'POST',
      });
      await refreshPublications();
      setUploadState('success');
      window.setTimeout(() => navigate('/admin/publications'), 700);
    } catch (error) {
      setUploadState('idle');
      setFileError(
        error instanceof Error ? error.message : 'PDF gagal diunggah. Silakan coba kembali.',
      );
    }
  };

  const busy = uploadState === 'uploading' || uploadState === 'verifying';
  const generatedSlug =
    title
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'publikasi';

  return (
    <AdminLayout title="Unggah Publikasi">
      <div className="max-w-3xl space-y-8">
        <button
          type="button"
          onClick={() => navigate('/admin/publications')}
          className="flex items-center gap-1 text-xs text-[#77777D] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Daftar Publikasi
        </button>

        <div className="space-y-6 rounded-sm border border-[#E5E5EB] bg-white p-6 shadow-xs dark:border-[#242429] dark:bg-[#0C0C0D] sm:p-8">
          <div className="border-b border-[#E5E5EB] pb-4 dark:border-[#242429]">
            <h2 className="font-display text-lg font-bold text-black dark:text-white">
              Unggah PDF untuk publikasi
            </h2>
            <p className="mt-1 text-xs text-[#77777D]">
              Berkas diperiksa sebelum publikasi tersedia di katalog.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-black dark:text-white">
                Berkas PDF <span className="text-[#DF2531]">*</span>
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  if (file) void handleFileSelect(file);
                  event.currentTarget.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  const file = event.dataTransfer.files[0];
                  if (file) void handleFileSelect(file);
                }}
                className="w-full rounded-xs border-2 border-dashed border-[#D0D0D5] bg-[#F6F6F8] p-8 text-center transition-colors hover:border-[#DF2531] dark:border-[#28282E] dark:bg-[#141416]"
              >
                {selectedFile ? (
                  <span className="flex flex-col items-center gap-2 text-xs">
                    <FileText className="h-8 w-8 text-[#DF2531]" />
                    <span className="font-semibold text-black dark:text-white">{selectedFile.name}</span>
                  </span>
                ) : (
                  <span className="flex flex-col items-center gap-2 text-xs">
                    <UploadCloud className="h-8 w-8 text-[#DF2531]" />
                    <span className="font-semibold text-black dark:text-white">
                      Klik atau seret PDF ke sini
                    </span>
                    <span className="text-[#77777D]">Pilih berkas publikasi untuk dilanjutkan.</span>
                  </span>
                )}
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-xs font-semibold text-black dark:text-white">
                Jenis Publikasi
                <select
                  value={publicationType}
                  onChange={(event) => setPublicationType(event.target.value as PublicationType)}
                  className="w-full rounded-xs border border-[#E5E5EB] bg-[#F6F6F8] px-3 py-2 font-normal dark:border-[#242429] dark:bg-[#141416]"
                >
                  <option value="work">Karya Digital Santri</option>
                  <option value="magazine_issue">Edisi Majalah Cetak</option>
                </select>
              </label>
              <label className="space-y-1.5 text-xs font-semibold text-black dark:text-white">
                Status Awal
                <select
                  value={desiredStatus}
                  onChange={(event) => setDesiredStatus(event.target.value as PublicationStatus)}
                  className="w-full rounded-xs border border-[#E5E5EB] bg-[#F6F6F8] px-3 py-2 font-normal dark:border-[#242429] dark:bg-[#141416]"
                >
                  <option value="draft">Draf — privat</option>
                  <option value="published">Terbit — publik</option>
                </select>
              </label>
            </div>

            <label className="block space-y-1.5 text-xs font-semibold text-black dark:text-white">
              Judul Publikasi
              <input
                required
                maxLength={200}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="w-full rounded-xs border border-[#E5E5EB] bg-[#F6F6F8] px-3 py-2 font-normal dark:border-[#242429] dark:bg-[#141416]"
              />
            </label>

            <label className="block space-y-1.5 text-xs font-semibold text-black dark:text-white">
              Deskripsi / Sinopsis
              <textarea
                required
                maxLength={5000}
                rows={4}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className="w-full rounded-xs border border-[#E5E5EB] bg-[#F6F6F8] px-3 py-2 font-normal dark:border-[#242429] dark:bg-[#141416]"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5 text-xs font-semibold text-black dark:text-white">
                Semester Terbit
                <input
                  maxLength={100}
                  value={semester}
                  onChange={(event) => setSemester(event.target.value)}
                  className="w-full rounded-xs border border-[#E5E5EB] bg-[#F6F6F8] px-3 py-2 font-normal dark:border-[#242429] dark:bg-[#141416]"
                />
              </label>
              <label className="block space-y-1.5 text-xs font-semibold text-black dark:text-white">
                Tema Edisi
                <input
                  maxLength={200}
                  value={theme}
                  onChange={(event) => setTheme(event.target.value)}
                  className="w-full rounded-xs border border-[#E5E5EB] bg-[#F6F6F8] px-3 py-2 font-normal dark:border-[#242429] dark:bg-[#141416]"
                />
              </label>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-[#77777D]">Slug URL (dibuat server)</span>
              <input
                readOnly
                value={generatedSlug}
                className="w-full rounded-xs border border-[#E5E5EB] bg-[#F6F6F8] px-3 py-2 font-mono text-xs text-[#77777D] dark:border-[#242429] dark:bg-[#141416]"
              />
            </div>

            {fileError && (
              <p role="alert" className="flex items-center gap-2 text-xs text-[#DF2531]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {fileError}
              </p>
            )}

            {uploadState !== 'idle' && (
              <div role="status" aria-live="polite" className="flex items-center gap-2 text-xs text-[#DF2531]">
                {uploadState === 'success' ? (
                  'PDF tersimpan dan metadata berhasil diverifikasi.'
                ) : (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {uploadState === 'uploading'
                      ? 'Mengunggah PDF langsung ke Supabase Storage...'
                      : 'Memverifikasi PDF dan menyimpan publikasi...'}
                  </>
                )}
              </div>
            )}

            <div className="flex justify-end gap-3 border-t border-[#E5E5EB] pt-4 dark:border-[#242429]">
              <button
                type="button"
                onClick={() => navigate('/admin/publications')}
                className="rounded-xs border border-[#E5E5EB] px-4 py-2 text-xs dark:border-[#242429]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={busy || uploadState === 'success'}
                className="inline-flex items-center gap-2 rounded-xs bg-[#DF2531] px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-50"
              >
                {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {uploadState === 'success' ? 'Tersimpan' : busy ? 'Memproses...' : 'Unggah & Simpan'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
};
