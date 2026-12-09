import argon2 from 'argon2';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { AdminAccountRecord, Database } from '../database.types';
import { hashAdminCredential } from '../auth/credentials';
import {
  normalizeAdminUsername,
  type AdminAccountCrypto,
} from '../auth/admin-account-crypto';
import { ApiError } from '../errors';

export interface AdminAccountSummary {
  id: string;
  username: string;
  role: 'admin';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminAccountPage {
  items: AdminAccountSummary[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

const unavailable = () =>
  new ApiError(
    503,
    'admin_accounts_unavailable',
    'Admin accounts are temporarily unavailable.',
  );

function toSummary(
  account: Pick<
    AdminAccountRecord,
    'id' | 'username_encrypted' | 'is_active' | 'created_at' | 'updated_at'
  >,
  crypto: AdminAccountCrypto,
): AdminAccountSummary {
  return {
    id: account.id,
    username: crypto.decryptUsername(account.username_encrypted),
    role: 'admin',
    isActive: account.is_active,
    createdAt: account.created_at,
    updatedAt: account.updated_at,
  };
}

export async function listAdminAccounts(
  client: SupabaseClient<Database>,
  crypto: AdminAccountCrypto,
  page: number,
  pageSize: number,
): Promise<AdminAccountPage> {
  const offset = (page - 1) * pageSize;
  const { data, error, count } = await client
    .from('admin_accounts')
    .select('id, username_encrypted, is_active, created_at, updated_at', {
      count: 'exact',
    })
    .order('created_at', { ascending: false })
    .range(offset, offset + pageSize - 1);
  if (error || !data || count === null) throw unavailable();

  return {
    items: data.map((account) => toSummary(account, crypto)),
    pagination: {
      page,
      pageSize,
      total: count,
      totalPages: Math.ceil(count / pageSize),
    },
  };
}

export async function findAdminAccountByUsernameHash(
  client: SupabaseClient<Database>,
  usernameLookupHash: string,
) {
  const { data, error } = await client
    .from('admin_accounts')
    .select(
      'id, username_hash, username_lookup_hash, username_encrypted, password_hash, is_active, session_version, created_by, created_at, updated_at',
    )
    .eq('username_lookup_hash', usernameLookupHash)
    .maybeSingle();
  if (error) throw unavailable();
  return data;
}

export async function getAdminAccountUsername(
  client: SupabaseClient<Database>,
  id: string,
  crypto: AdminAccountCrypto,
): Promise<string> {
  const { data, error } = await client
    .from('admin_accounts')
    .select('username_encrypted')
    .eq('id', id)
    .maybeSingle();
  if (error || !data) throw unavailable();
  return crypto.decryptUsername(data.username_encrypted);
}

export async function createAdminAccount(
  client: SupabaseClient<Database>,
  crypto: AdminAccountCrypto,
  input: { username: string; password: string },
  rootUsernameHash: string,
  createdBy: string,
): Promise<AdminAccountSummary> {
  const username = input.username.trim();
  const normalizedUsername = normalizeAdminUsername(username);
  if (await argon2.verify(rootUsernameHash, username)) {
    throw new ApiError(409, 'admin_username_exists', 'That username is already in use.');
  }

  const usernameHash = await hashAdminCredential(normalizedUsername);
  const passwordHash = await hashAdminCredential(input.password);
  const { data, error } = await client
    .from('admin_accounts')
    .insert({
      username_hash: usernameHash,
      username_lookup_hash: crypto.lookupHash(normalizedUsername),
      username_encrypted: crypto.encryptUsername(username),
      password_hash: passwordHash,
      is_active: true,
      session_version: 1,
      created_by: createdBy,
    })
    .select('id, username_encrypted, is_active, created_at, updated_at')
    .single();

  if (error?.code === '23505') {
    throw new ApiError(409, 'admin_username_exists', 'That username is already in use.');
  }
  if (error || !data) throw unavailable();
  return toSummary(data, crypto);
}

export async function updateAdminAccount(
  client: SupabaseClient<Database>,
  crypto: AdminAccountCrypto,
  id: string,
  updates: { password?: string; isActive?: boolean },
): Promise<AdminAccountSummary> {
  const values: Database['public']['Tables']['admin_accounts']['Update'] = {};
  if (updates.password !== undefined) {
    values.password_hash = await hashAdminCredential(updates.password);
  }
  if (updates.isActive !== undefined) {
    values.is_active = updates.isActive;
  }

  const { data, error } = await client
    .from('admin_accounts')
    .update(values)
    .eq('id', id)
    .select('id, username_encrypted, is_active, created_at, updated_at')
    .maybeSingle();
  if (error) throw unavailable();
  if (!data) {
    throw new ApiError(404, 'admin_account_not_found', 'Admin account not found.');
  }
  return toSummary(data, crypto);
}

export function isAdminAccountActive(
  account: Pick<AdminAccountRecord, 'is_active' | 'session_version'> | null,
  sessionVersion: number,
): boolean {
  return account !== null &&
    account.is_active &&
    account.session_version === sessionVersion;
}
