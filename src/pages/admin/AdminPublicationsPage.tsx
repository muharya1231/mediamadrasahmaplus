import React, { useEffect, useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { 
  Search, 
  Plus, 
  Trash2, 
  Edit3, 
  ExternalLink, 
  AlertTriangle, 
  ChevronLeft,
  ChevronRight,
  FileText,
  Download,
  Check
} from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { usePublications } from '../../context/PublicationContext';
import { EditorialStage, Publication, PublicationStatus, PublicationType } from '../../types';

export const AdminPublicationsPage: React.FC = () => {
  const { publications, deletePublication, updatePublication, isPublicationsLoading } = usePublications();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PublicationStatus>('all');
  const [deleteCandidate, setDeleteCandidate] = useState<Publication | null>(null);
  const [page, setPage] = useState(1);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const pageSize = 8;
  const requestedType = searchParams.get('type');
  const typeFilter: 'all' | PublicationType =
    requestedType === 'work' || requestedType === 'magazine_issue'
      ? requestedType
      : 'all';
  const requestedStage = searchParams.get('stage');
  const stageFilter: 'all' | EditorialStage =
    requestedStage === 'review' || requestedStage === 'editing' || requestedStage === 'published'
      ? requestedStage
      : 'all';

  useEffect(() => {
    setPage(1);
  }, [stageFilter, typeFilter]);

  const filtered = useMemo(() => {
    return publications.filter((item) => {
      const matchSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        (item.original_filename ?? '').toLowerCase().includes(search.toLowerCase()) ||
        (item.semester && item.semester.toLowerCase().includes(search.toLowerCase()));

      const matchType = typeFilter === 'all' || item.publication_type === typeFilter;
      const matchStatus = statusFilter === 'all' || item.status === statusFilter;
      const itemStage =
        item.editorial_stage ?? (item.status === 'published' ? 'published' : 'review');
      const matchStage = stageFilter === 'all' || itemStage === stageFilter;

      return matchSearch && matchType && matchStatus && matchStage;
    });
  }, [publications, search, typeFilter, statusFilter, stageFilter]);

  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const paginatedItems = filtered.slice((page - 1) * pageSize, page * pageSize);

  const confirmDelete = async () => {
    if (deleteCandidate) {
      try {
        await deletePublication(deleteCandidate.id);
        setActionError(null);
      } catch (error) {
        setActionError(error instanceof Error ? error.message : 'Publikasi gagal dihapus.');
      }
      setDeleteCandidate(null);
    }
  };

  const toggleStatus = async (pub: Publication) => {
    const nextStatus: PublicationStatus = pub.status === 'published' ? 'draft' : 'published';
    try {
      await updatePublication(pub.id, { status: nextStatus });
      setActionError(null);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Status publikasi gagal diperbarui.');
    }
  };

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(publications, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `media_madrasah_backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setExportNotice("Cadangan berkas metadata JSON berhasil diunduh.");
    setTimeout(() => setExportNotice(null), 3000);
  };

  return (
    <AdminLayout title="Manajemen Publikasi & Berkas Redaksi">
      <div className="space-y-6 max-w-6xl">
        
        {/* Notice alert */}
        {exportNotice && (
          <div className="p-3 bg-red-50 dark:bg-[#1C080A] border border-[#DF2531]/30 rounded-xs text-xs text-[#DF2531] flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>{exportNotice}</span>
          </div>
        )}
        {actionError && (
          <p role="alert" className="text-xs text-[#DF2531]">{actionError}</p>
        )}

        {/* Top Control Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          
          {/* Search */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#77777D] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari judul, berkas, atau semester..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-[#0C0C0D] border border-[#E5E5EB] dark:border-[#242429] rounded-xs text-black dark:text-white focus:outline-none focus:border-[#DF2531]"
            />
          </div>

          {/* Filters & Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            
            <select
              value={typeFilter}
              onChange={(e) => {
                const value = e.target.value;
                if (value === 'all' || value === 'work' || value === 'magazine_issue') {
                  setSearchParams((current) => {
                    const next = new URLSearchParams(current);
                    if (value === 'all') next.delete('type');
                    else next.set('type', value);
                    return next;
                  }, { replace: true });
                }
                setPage(1);
              }}
              aria-label="Filter jenis publikasi"
              className="px-2.5 py-2 text-xs bg-white dark:bg-[#0C0C0D] border border-[#E5E5EB] dark:border-[#242429] rounded-xs text-black dark:text-white focus:outline-none"
            >
              <option value="all">Semua Jenis</option>
              <option value="magazine_issue">Majalah Cetak</option>
              <option value="work">Karya Digital Santri</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                const value = e.target.value;
                if (value === 'all' || value === 'draft' || value === 'published') {
                  setStatusFilter(value);
                }
                setPage(1);
              }}
              aria-label="Filter status publikasi"
              className="px-2.5 py-2 text-xs bg-white dark:bg-[#0C0C0D] border border-[#E5E5EB] dark:border-[#242429] rounded-xs text-black dark:text-white focus:outline-none"
            >
              <option value="all">Semua Status</option>
              <option value="published">Diterbitkan</option>
              <option value="draft">Draf</option>
            </select>

            <select
              value={stageFilter}
              onChange={(e) => {
                const value = e.target.value;
                if (value === 'all' || value === 'review' || value === 'editing' || value === 'published') {
                  setSearchParams((current) => {
                    const next = new URLSearchParams(current);
                    if (value === 'all') next.delete('stage');
                    else next.set('stage', value);
                    return next;
                  }, { replace: true });
                }
                setPage(1);
              }}
              aria-label="Filter tahap editorial"
              className="px-2.5 py-2 text-xs bg-white dark:bg-[#0C0C0D] border border-[#E5E5EB] dark:border-[#242429] rounded-xs text-black dark:text-white focus:outline-none"
            >
              <option value="all">Semua Tahap</option>
              <option value="review">Kurasi</option>
              <option value="editing">Penyuntingan</option>
              <option value="published">Terbit</option>
            </select>

            {/* Export JSON Backup */}
            {publications.length > 0 && (
              <button
                onClick={handleExportJSON}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#E5E5EB] dark:border-[#242429] hover:bg-[#F6F6F8] dark:hover:bg-[#141416] text-black dark:text-white rounded-xs transition-colors cursor-pointer"
                title="Unduh Cadangan Metadata JSON"
              >
                <Download className="w-3.5 h-3.5 text-[#DF2531]" />
                <span className="hidden sm:inline">Ekspor JSON</span>
              </button>
            )}

            {/* Upload Publication */}
            <Link
              to="/admin/publications/new"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#DF2531] hover:bg-[#C01A25] text-white rounded-xs shadow-xs transition-colors shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Unggah Naskah</span>
            </Link>

          </div>
        </div>

        {/* Table Container */}
        <div className="bg-white dark:bg-[#0C0C0D] border border-[#E5E5EB] dark:border-[#242429] rounded-sm overflow-hidden shadow-xs">
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F6F6F8] dark:bg-[#050506] text-[#77777D] border-b border-[#E5E5EB] dark:border-[#242429] font-semibold">
                <tr>
                  <th className="p-3.5 pl-5">Judul Publikasi</th>
                  <th className="p-3.5">Jenis</th>
                  <th className="p-3.5">Semester & Tema</th>
                  <th className="p-3.5">Status Publikasi</th>
                  <th className="p-3.5 pr-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5EB] dark:divide-[#242429]">
                {isPublicationsLoading ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center text-xs text-[#77777D]">
                      Memuat publikasi dari server...
                    </td>
                  </tr>
                ) : paginatedItems.length > 0 ? (
                  paginatedItems.map((pub) => {
                    const isPublished = pub.status === 'published';
                    const detailHref = pub.publication_type === 'magazine_issue' 
                      ? `/majalah/${pub.slug}` 
                      : `/karya/${pub.slug}`;

                    return (
                      <tr key={pub.id} className="hover:bg-[#F6F6F8] dark:hover:bg-[#141416] transition-colors">
                        <td className="p-3.5 pl-5">
                          <div className="font-semibold text-black dark:text-white truncate max-w-sm">
                            {pub.title}
                          </div>
                          <div className="text-[11px] text-[#77777D] font-mono truncate max-w-xs">
                            {pub.original_filename ?? 'Berkas PDF'}
                          </div>
                        </td>
                        <td className="p-3.5">
                          <span className="text-[#555555] dark:text-[#A0A0A5]">
                            {pub.publication_type === 'magazine_issue' ? 'Majalah Cetak' : 'Karya Digital'}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <div className="text-[#555555] dark:text-[#A0A0A5]">
                            {pub.semester || '-'}
                          </div>
                          {pub.theme && (
                            <div className="text-[11px] text-[#77777D] italic truncate max-w-[200px]">
                              {pub.theme}
                            </div>
                          )}
                        </td>
                        <td className="p-3.5">
                          <button
                            onClick={() => toggleStatus(pub)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xs text-[11px] font-semibold transition-colors cursor-pointer ${
                              isPublished
                                ? 'bg-red-50 text-[#DF2531] dark:bg-[#1E080A] dark:text-[#DF2531] border border-red-200 dark:border-[#641116]'
                                : 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-900'
                            }`}
                            title="Klik untuk mengubah status draf / terbit"
                          >
                            <span>{isPublished ? 'Published' : 'Draft'}</span>
                          </button>
                        </td>
                        <td className="p-3.5 pr-5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {isPublished && (
                              <Link
                                to={detailHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 text-stone-600 hover:text-[#DF2531] transition-colors"
                                title="Lihat di Halaman Pembaca"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </Link>
                            )}

                            <Link
                              to={`/admin/publications/${pub.id}/edit`}
                              className="p-1.5 text-stone-600 hover:text-[#DF2531] transition-colors"
                              title="Edit Metadata"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </Link>

                            <button
                              onClick={() => setDeleteCandidate(pub)}
                              className="p-1.5 text-stone-400 hover:text-[#DF2531] transition-colors cursor-pointer"
                              title="Hapus Publikasi"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="p-12 text-center text-[#77777D]">
                      <div className="space-y-3">
                        <FileText className="w-8 h-8 text-[#77777D] mx-auto stroke-[1.5]" />
                        <div className="text-xs font-semibold text-black dark:text-white">
                          Tidak ada naskah publikasi ditemukan
                        </div>
                        <p className="text-[11px] text-[#77777D] max-w-sm mx-auto">
                          Belum ada publikasi yang tersimpan di sistem atau hasil pencarian nihil.
                        </p>
                        <div className="flex items-center justify-center gap-3 pt-2">
                          <Link
                            to="/admin/publications/new"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#DF2531] text-white text-xs font-semibold rounded-xs shadow-xs"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Tambah Publikasi</span>
                          </Link>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="p-4 border-t border-[#E5E5EB] dark:border-[#242429] flex items-center justify-between text-xs text-[#77777D] font-mono">
            <div>
              Menampilkan {filtered.length === 0 ? 0 : (page - 1) * pageSize + 1} - {Math.min(page * pageSize, filtered.length)} dari {filtered.length} publikasi
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="p-1 rounded-xs border border-[#E5E5EB] dark:border-[#242429] disabled:opacity-30 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="tabular-nums">Hal {page} dari {totalPages}</span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="p-1 rounded-xs border border-[#E5E5EB] dark:border-[#242429] disabled:opacity-30 cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* Delete Confirmation Modal */}
      {deleteCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#0C0C0D] max-w-md w-full p-6 rounded-sm border border-red-200 dark:border-[#641116] shadow-xl space-y-4">
            <div className="flex items-center gap-3 text-[#DF2531]">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="font-display text-lg font-bold text-black dark:text-white">
                Konfirmasi Hapus Publikasi
              </h3>
            </div>
            
            <p className="text-xs text-[#555555] dark:text-[#A0A0A5] leading-relaxed">
              Apakah Anda yakin ingin menghapus publikasi <strong>"{deleteCandidate.title}"</strong> ({deleteCandidate.original_filename})? 
              Tindakan ini akan menghapus data metadata dan berkas PDF terkait dari penyimpanan.
            </p>

            <div className="pt-2 flex justify-end gap-3 text-xs">
              <button
                onClick={() => setDeleteCandidate(null)}
                className="px-4 py-2 border border-[#E5E5EB] dark:border-[#242429] rounded-xs font-medium hover:bg-stone-50"
              >
                Batal
              </button>
              <button
                onClick={() => void confirmDelete()}
                className="px-4 py-2 bg-[#DF2531] hover:bg-[#C01A25] text-white rounded-xs font-semibold"
              >
                Hapus Publikasi
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
