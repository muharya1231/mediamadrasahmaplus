import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  FileText, 
  ArrowLeft, 
  Save, 
  Trash2, 
  AlertTriangle, 
  CheckCircle2
} from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { usePublications } from '../../context/PublicationContext';
import { EditorialStage, PublicationType } from '../../types';

export const AdminEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    getPublicationById,
    updatePublication,
    deletePublication,
    isPublicationsLoading,
  } = usePublications();

  const publication = id ? getPublicationById(id) : undefined;

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [publicationType, setPublicationType] = useState<PublicationType>('work');
  const [semester, setSemester] = useState('');
  const [theme, setTheme] = useState('');
  const [editorialStage, setEditorialStage] = useState<EditorialStage>('review');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (publication) {
      setTitle(publication.title);
      setSlug(publication.slug);
      setDescription(publication.description);
      setPublicationType(publication.publication_type);
      setSemester(publication.semester || '');
      setTheme(publication.theme || '');
      setEditorialStage(
        publication.editorial_stage ?? (publication.status === 'published' ? 'published' : 'review'),
      );
    }
  }, [publication]);

  if (!publication) {
    return (
      <AdminLayout title={isPublicationsLoading ? 'Memuat Publikasi' : 'Publikasi Tidak Ditemukan'}>
        <div className="p-8 text-center space-y-4">
          <p className="text-xs text-[#77777D]">
            {isPublicationsLoading
              ? 'Memuat data dari server...'
              : `Publikasi dengan ID ${id} tidak ditemukan.`}
          </p>
          <button
            onClick={() => navigate('/admin/publications')}
            className="px-4 py-2 text-xs font-semibold bg-[#DF2531] text-white rounded-xs"
          >
            Kembali ke Daftar Publikasi
          </button>
        </div>
      </AdminLayout>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setActionError(null);
    try {
      await updatePublication(publication.id, {
        title,
        description,
        publication_type: publicationType,
        semester: semester || null,
        theme: theme || null,
        editorial_stage: editorialStage,
      });
      setSaveSuccess(true);
      setTimeout(() => navigate('/admin/publications'), 700);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Metadata gagal disimpan.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    setActionError(null);
    try {
      await deletePublication(publication.id);
      navigate('/admin/publications');
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Publikasi gagal dihapus.');
      setShowDeleteModal(false);
    }
  };

  return (
    <AdminLayout title={`Sunting Publikasi: ${publication.title}`}>
      <div className="max-w-3xl space-y-6">
        
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between text-xs text-[#77777D]">
          <button
            onClick={() => navigate('/admin/publications')}
            className="hover:underline flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Daftar Publikasi</span>
          </button>

          <button
            onClick={() => setShowDeleteModal(true)}
            className="text-[#DF2531] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Hapus Publikasi Ini</span>
          </button>
        </div>

        {/* Active File Information Box */}
        <div className="bg-white dark:bg-[#0C0C0D] border border-[#E5E5EB] dark:border-[#242429] rounded-sm p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#DF2531] text-white rounded-xs">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-black dark:text-white">
                {publication.original_filename ?? 'Berkas PDF'}
              </div>
              <div className="text-[11px] text-[#77777D] font-mono">
                Berkas publikasi
              </div>
            </div>
          </div>

          <span className="text-[10px] font-mono px-2 py-0.5 rounded-xs bg-red-50 text-[#DF2531] dark:bg-[#1E080A]">
            PDF tersimpan
          </span>
        </div>

        {/* Edit Form */}
        <div className="bg-white dark:bg-[#0C0C0D] border border-[#E5E5EB] dark:border-[#242429] rounded-sm p-6 sm:p-8 space-y-6 shadow-xs">
          
          {saveSuccess && (
            <div className="p-3 bg-red-50 dark:bg-[#1E080A] border border-red-200 dark:border-[#641116] text-[#DF2531] rounded-xs flex items-center gap-2 text-xs">
              <CheckCircle2 className="w-4 h-4 text-[#DF2531]" />
              <span>Perubahan metadata publikasi berhasil disimpan!</span>
            </div>
          )}
          {actionError && (
            <p role="alert" className="text-xs text-[#DF2531]">{actionError}</p>
          )}

          <form onSubmit={handleSave} className="space-y-5">
            
            {/* Status & Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="editorial-stage" className="block text-xs font-semibold text-black dark:text-white">
                  Tahap Editorial
                </label>
                <select
                  id="editorial-stage"
                  value={editorialStage}
                  onChange={(e) => setEditorialStage(e.target.value as EditorialStage)}
                  className="w-full px-3 py-2 text-xs bg-[#F6F6F8] dark:bg-[#141416] border border-[#E5E5EB] dark:border-[#242429] rounded-xs text-black dark:text-white focus:outline-none"
                >
                  <option value="review">Kurasi</option>
                  <option value="editing">Penyuntingan</option>
                  <option value="published">Terbit</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-black dark:text-white">
                  Jenis Publikasi
                </label>
                <select
                  value={publicationType}
                  onChange={(e) => setPublicationType(e.target.value as PublicationType)}
                  className="w-full px-3 py-2 text-xs bg-[#F6F6F8] dark:bg-[#141416] border border-[#E5E5EB] dark:border-[#242429] rounded-xs text-black dark:text-white focus:outline-none"
                >
                  <option value="work">Karya Digital Santri</option>
                  <option value="magazine_issue">Edisi Majalah Cetak</option>
                </select>
              </div>
            </div>

            {/* Title */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-black dark:text-white">
                Judul Publikasi
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F6F6F8] dark:bg-[#141416] border border-[#E5E5EB] dark:border-[#242429] rounded-xs text-black dark:text-white focus:outline-none"
              />
            </div>

            {/* Slug */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#77777D]">
                Slug URL
              </label>
              <input
                type="text"
                value={slug}
                readOnly
                className="w-full px-3 py-2 text-xs bg-[#F6F6F8] dark:bg-[#141416] border border-[#E5E5EB] dark:border-[#242429] rounded-xs text-[#77777D] font-mono focus:outline-none"
              />
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-black dark:text-white">
                Deskripsi / Sinopsis
              </label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F6F6F8] dark:bg-[#141416] border border-[#E5E5EB] dark:border-[#242429] rounded-xs text-black dark:text-white focus:outline-none"
              />
            </div>

            {/* Semester & Theme */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-black dark:text-white">
                  Semester Terbit
                </label>
                <input
                  type="text"
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F6F6F8] dark:bg-[#141416] border border-[#E5E5EB] dark:border-[#242429] rounded-xs text-black dark:text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-black dark:text-white">
                  Tema Edisi
                </label>
                <input
                  type="text"
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F6F6F8] dark:bg-[#141416] border border-[#E5E5EB] dark:border-[#242429] rounded-xs text-black dark:text-white"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-[#E5E5EB] dark:border-[#242429] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate('/admin/publications')}
                className="px-4 py-2 text-xs font-medium border border-[#E5E5EB] dark:border-[#242429] rounded-xs"
              >
                Batal
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold bg-[#DF2531] hover:bg-[#C01A25] text-white rounded-xs shadow-xs"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
              </button>
            </div>

          </form>

        </div>

      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#0C0C0D] max-w-md w-full p-6 rounded-sm border border-red-200 dark:border-[#641116] shadow-xl space-y-4">
            <div className="flex items-center gap-3 text-[#DF2531]">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="font-display text-lg font-bold text-black dark:text-white">
                Hapus Publikasi Ini?
              </h3>
            </div>
            
            <p className="text-xs text-[#555555] dark:text-[#A0A0A5] leading-relaxed">
              Apakah Anda yakin ingin menghapus publikasi <strong>"{publication.title}"</strong>? Berkas PDF dan catatan metadata akan dihapus secara permanen.
            </p>

            <div className="pt-2 flex justify-end gap-3 text-xs">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 border border-[#E5E5EB] rounded-xs font-medium hover:bg-stone-50"
              >
                Batal
              </button>
              <button
                onClick={() => void handleDelete()}
                className="px-4 py-2 bg-[#DF2531] hover:bg-[#C01A25] text-white rounded-xs font-semibold"
              >
                Ya, Hapus Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
