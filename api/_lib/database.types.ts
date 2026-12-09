export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type PublicationType = 'work' | 'magazine_issue';
export type PublicationStatus = 'draft' | 'published';
export type EditorialStage = 'review' | 'editing' | 'published';
export type UploadIntentStatus = 'pending' | 'completed' | 'failed' | 'expired';

export type PublicationRecord = {
  id: string;
  title: string;
  slug: string;
  description: string;
  publication_type: PublicationType;
  semester: string | null;
  theme: string | null;
  original_filename: string;
  storage_bucket: string;
  storage_path: string;
  mime_type: string;
  file_size_bytes: number;
  status: PublicationStatus;
  published_at: string | null;
  editorial_stage: EditorialStage;
  created_at: string;
  updated_at: string;
};

export type UploadIntentRecord = {
  id: string;
  title: string;
  slug: string;
  description: string;
  publication_type: PublicationType;
  semester: string | null;
  theme: string | null;
  original_filename: string;
  storage_bucket: string;
  storage_path: string;
  mime_type: string;
  file_size_bytes: number;
  desired_status: PublicationStatus;
  status: UploadIntentStatus;
  expires_at: string;
  created_at: string;
  completed_at: string | null;
};

export type AdminAccountRecord = {
  id: string;
  username_hash: string;
  username_lookup_hash: string;
  username_encrypted: string;
  password_hash: string;
  is_active: boolean;
  session_version: number;
  created_by: string;
  created_at: string;
  updated_at: string;
};

type Table<Row, Insert, Update> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export interface Database {
  public: {
    Tables: {
      publications: Table<
        PublicationRecord,
        Omit<PublicationRecord, 'id' | 'created_at' | 'updated_at'> &
          Partial<Pick<PublicationRecord, 'id' | 'created_at' | 'updated_at'>>,
        Partial<PublicationRecord>
      >;
      upload_intents: Table<
        UploadIntentRecord,
        Omit<UploadIntentRecord, 'id' | 'created_at' | 'completed_at'> &
          Partial<Pick<UploadIntentRecord, 'id' | 'created_at' | 'completed_at'>>,
        Partial<UploadIntentRecord>
      >;
      admin_login_attempts: Table<
        {
          id: string;
          attempt_id: string;
          identifier_hash: string;
          attempted_at: string;
          succeeded: boolean;
          completed_at: string | null;
        },
        {
          id?: string;
          attempt_id: string;
          identifier_hash: string;
          attempted_at?: string;
          succeeded?: boolean;
          completed_at?: string | null;
        },
        Partial<{
          id: string;
          attempt_id: string;
          identifier_hash: string;
          attempted_at: string;
          succeeded: boolean;
          completed_at: string | null;
        }>
      >;
      admin_accounts: Table<
        AdminAccountRecord,
        Omit<AdminAccountRecord, 'id' | 'created_at' | 'updated_at'> &
          Partial<Pick<AdminAccountRecord, 'id' | 'created_at' | 'updated_at'>>,
        Partial<AdminAccountRecord>
      >;
    };
    Views: Record<string, never>;
    Functions: {
      begin_admin_login_attempt: {
        Args: {
          p_identifier_hashes: string[];
        };
        Returns: {
          allowed: boolean;
          retry_after_seconds: number;
          attempt_id: string | null;
        }[];
      };
      finish_admin_login_attempt: {
        Args: { p_attempt_id: string; p_succeeded: boolean };
        Returns: undefined;
      };
      admin_list_publications: {
        Args: {
          p_search: string | null;
          p_status: string;
          p_type: string;
          p_limit: number;
          p_offset: number;
        };
        Returns: Json;
      };
      public_editorial_stage_counts: {
        Args: Record<string, never>;
        Returns: {
          stage: string;
          publication_count: number;
        }[];
      };
      complete_upload_intent: {
        Args: { p_intent_id: string };
        Returns: Json;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
