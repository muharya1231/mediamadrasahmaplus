import { createClient } from '@supabase/supabase-js';

let storageClient: ReturnType<typeof createClient> | undefined;

function getStorageClient() {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (
    !url ||
    !publishableKey ||
    /^(?:YOUR_|REPLACE_WITH_)/i.test(url) ||
    /^(?:YOUR_|REPLACE_WITH_)/i.test(publishableKey)
  ) {
    throw new Error('Konfigurasi upload Supabase belum lengkap.');
  }

  storageClient ??= createClient(url, publishableKey, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });
  return storageClient;
}

export async function uploadPdfToSignedPath(
  bucket: string,
  path: string,
  token: string,
  file: File,
): Promise<void> {
  const { error } = await getStorageClient()
    .storage
    .from(bucket)
    .uploadToSignedUrl(path, token, file, {
      cacheControl: '3600',
      contentType: 'application/pdf',
    });

  if (error) {
    throw new Error('Supabase gagal menyimpan PDF. Periksa konfigurasi dan batas Storage proyek.');
  }
}
