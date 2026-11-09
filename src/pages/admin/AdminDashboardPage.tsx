import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, FileText, Newspaper, Plus } from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { EditorialFlow } from '../../components/EditorialFlow';
import { usePublications } from '../../context/PublicationContext';

export const AdminDashboardPage: React.FC = () => {
  const { publications } = usePublications();

  const stageCount = {
    review: publications.filter(p => (p.editorial_stage ?? (p.status === 'published' ? 'published' : 'review')) === 'review').length,
    editing: publications.filter(p => p.editorial_stage === 'editing').length,
    published: publications.filter(p => p.status === 'published').length,
  };
  const workCount = publications.filter((publication) => publication.publication_type === 'work').length;
  const magazineCount = publications.filter((publication) => publication.publication_type === 'magazine_issue').length;

  const recentPublications = [...publications]
    .sort((a, b) => new Date(b.updated_at ?? b.created_at ?? '').getTime() - new Date(a.updated_at ?? a.created_at ?? '').getTime())
    .slice(0, 5);

  return (
    <AdminLayout title="Ringkasan Dashboard Redaksi">
      <div className="space-y-8 max-w-6xl">
        
        {/* Banner Quick Welcome */}
        <div className="bg-white dark:bg-[#0C0C0D] border border-[#E5E5EB] dark:border-[#242429] rounded-sm p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-black dark:text-white">
              Ringkasan alur penerbitan
            </h2>
            <p className="text-xs text-[#77777D]">
              Pantau naskah dari kurasi hingga terbit.
            </p>
          </div>

          <Link
            to="/admin/publications/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#DF2531] hover:bg-[#C01A25] text-white rounded-xs transition-colors shrink-0 shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Publikasi</span>
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <Link
            to="/admin/publications"
            className="border border-[#E5E5EB] bg-white p-5 transition-colors hover:border-[#DF2531]/60 dark:border-[#242429] dark:bg-[#0C0C0D]"
          >
            <div className="flex items-center justify-between text-sm text-[#555555] dark:text-[#A0A0A5]">
              <span>Total publikasi</span>
              <FileText className="h-4 w-4 text-[#DF2531]" aria-hidden="true" />
            </div>
            <div className="mt-2 font-display text-3xl font-bold text-black dark:text-white tabular-nums">
              {publications.length}
            </div>
          </Link>
          <Link
            to="/admin/publications?type=work"
            className="border border-[#E5E5EB] bg-white p-5 transition-colors hover:border-[#DF2531]/60 dark:border-[#242429] dark:bg-[#0C0C0D]"
          >
            <div className="flex items-center justify-between text-sm text-[#555555] dark:text-[#A0A0A5]">
              <span>Karya digital</span>
              <BookOpen className="h-4 w-4 text-[#DF2531]" aria-hidden="true" />
            </div>
            <div className="mt-2 font-display text-3xl font-bold text-black dark:text-white tabular-nums">
              {workCount}
            </div>
          </Link>
          <Link
            to="/admin/publications?type=magazine_issue"
            className="border border-[#E5E5EB] bg-white p-5 transition-colors hover:border-[#DF2531]/60 dark:border-[#242429] dark:bg-[#0C0C0D]"
          >
            <div className="flex items-center justify-between text-sm text-[#555555] dark:text-[#A0A0A5]">
              <span>Edisi majalah</span>
              <Newspaper className="h-4 w-4 text-[#DF2531]" aria-hidden="true" />
            </div>
            <div className="mt-2 font-display text-3xl font-bold text-black dark:text-white tabular-nums">
              {magazineCount}
            </div>
          </Link>
        </div>

        <EditorialFlow mode="admin" counts={stageCount} />

        {/* Recent Publications Table */}
        <div className="bg-white dark:bg-[#0C0C0D] border border-[#E5E5EB] dark:border-[#242429] rounded-sm overflow-hidden space-y-0">
          <div className="p-5 border-b border-[#E5E5EB] dark:border-[#242429] flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-black dark:text-white">
                Daftar Publikasi Terbaru
              </h3>
              <p className="text-xs text-[#77777D]">
                Naskah majalah dan karya digital yang paling akhir diperbarui.
              </p>
            </div>
            <Link
              to="/admin/publications"
              className="text-xs font-semibold text-[#DF2531] hover:underline"
            >
              Lihat Semua Publikasi
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F6F6F8] dark:bg-[#050506] text-[#77777D] border-b border-[#E5E5EB] dark:border-[#242429] font-semibold">
                <tr>
                  <th className="p-3.5 pl-5">Judul & Berkas</th>
                  <th className="p-3.5">Jenis</th>
                  <th className="p-3.5">Semester / Tema</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 pr-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5EB] dark:divide-[#242429]">
                {recentPublications.length > 0 ? (
                  recentPublications.map((pub) => {
                    const isPublished = pub.status === 'published';
                    return (
                      <tr key={pub.id} className="hover:bg-[#F6F6F8] dark:hover:bg-[#141416] transition-colors">
                        <td className="p-3.5 pl-5">
                          <div className="font-semibold text-black dark:text-white truncate max-w-xs">
                            {pub.title}
                          </div>
                          <div className="text-[11px] text-[#77777D] font-mono">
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
                            <div className="text-[11px] text-[#77777D] italic truncate max-w-xs">
                              {pub.theme}
                            </div>
                          )}
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-xs text-[10px] font-semibold ${
                              isPublished
                                ? 'bg-red-50 text-[#DF2531] dark:bg-[#1E080A] dark:text-[#DF2531] border border-red-200 dark:border-[#641116]'
                                : 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-900'
                            }`}
                          >
                            {isPublished ? 'Published' : 'Draft'}
                          </span>
                        </td>
                        <td className="p-3.5 pr-5 text-right">
                          <Link
                            to={`/admin/publications/${pub.id}/edit`}
                            className="font-semibold text-[#DF2531] hover:underline"
                          >
                            Kelola
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="p-10 text-center">
                      <div className="space-y-3">
                        <FileText className="w-8 h-8 text-[#77777D] mx-auto stroke-[1.5]" />
                        <div className="text-xs font-semibold text-black dark:text-white">
                          Belum ada publikasi yang diunggah
                        </div>
                        <p className="text-[11px] text-[#77777D] max-w-xs mx-auto">
                          Mulai dengan menambahkan karya digital atau edisi majalah.
                        </p>
                        <Link
                          to="/admin/publications/new"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#DF2531] text-white text-xs font-semibold rounded-xs shadow-xs"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Tambah Publikasi Pertama</span>
                        </Link>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </AdminLayout>
  );
};
