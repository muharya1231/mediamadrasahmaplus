export type PublicationType = 'work' | 'magazine_issue';
export type PublicationStatus = 'draft' | 'published';
export type EditorialStage = 'review' | 'editing' | 'published';

export interface Publication {
  id: string;
  title: string;
  slug: string;
  description: string;
  publication_type: PublicationType;
  semester: string | null;
  theme: string | null;
  original_filename?: string;
  storage_path?: string;
  mime_type?: string;
  file_size_bytes?: number;
  status: PublicationStatus;
  published_at: string | null;
  editorial_stage?: EditorialStage;
  created_at?: string;
  updated_at?: string;
}

export interface DesignTokenAuditItem {
  token: string;
  hex: string;
  role: string;
  wcagContrast: string;
  wcagStatus: 'AAA' | 'AA' | 'Pass (Large)' | 'Surface';
  derivedFrom?: string;
}
