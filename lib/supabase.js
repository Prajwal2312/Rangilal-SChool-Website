import { createClient } from '@supabase/supabase-js';

const cleanEnv = (val) =>
  (val || '')
    .trim()
    .replace(/^['"]|['"]$/g, '');

const supabaseUrl = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL).replace(/\/+$/, '');
const supabaseAnonKey = cleanEnv(
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
);

export const isSupabaseConfigured = () => {
  if (!supabaseUrl || !supabaseAnonKey) return false;
  if (supabaseUrl.includes('placeholder.supabase.co')) return false;
  if (supabaseAnonKey === 'anon' || supabaseAnonKey === 'placeholder-anon-key') return false;
  try {
    const parsed = new URL(supabaseUrl);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

if (typeof window !== 'undefined' && !isSupabaseConfigured()) {
  console.warn(
    '[Supabase Configuration] NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY is not configured properly in .env.local'
  );
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);

/**
 * Returns the public URL for an image in the 'gallery' storage bucket.
 * Handles existing full URLs and empty/null paths safely.
 */
export const photoUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
    return path;
  }
  try {
    const { data } = supabase.storage.from('gallery').getPublicUrl(path);
    return data?.publicUrl || '';
  } catch (err) {
    console.error('Error generating photo URL:', err);
    return '';
  }
};

/**
 * Helper to normalize and describe Supabase errors consistently
 */
export const formatSupabaseError = (error) => {
  if (!error) return 'An unexpected error occurred.';
  const msg = typeof error === 'string' ? error : error.message || '';
  if (!msg) return 'Database operation failed.';

  if (
    msg.includes('<!DOCTYPE html') ||
    msg.includes('Error code 526') ||
    msg.includes('hibernation-pool')
  ) {
    return 'The school database service is temporarily paused or unreachable. Please try again later or contact the school office.';
  }
  if (
    msg.includes('Failed to fetch') ||
    msg.includes('fetch failed') ||
    msg.includes('NetworkError')
  ) {
    return 'Unable to reach the school database right now. Please check your connection or contact the school office directly.';
  }
  return msg;
};

/**
 * Detects whether a Supabase/PostgREST error indicates that optional
 * transformation tables or columns have not yet been migrated.
 */
export const isMissingSchemaError = (error) => {
  if (!error) return false;
  const code = String(error.code || '');
  const msg = String(error.message || '');
  return (
    code === '42P01' ||
    code === '42703' ||
    code === 'PGRST204' ||
    code === 'PGRST205' ||
    msg.includes('does not exist') ||
    msg.includes('Could not find') ||
    msg.includes('schema cache')
  );
};

/**
 * Fetches public news/notices safely, supporting both base schema and
 * upgraded Notice Board columns (priority, status, deadline, expires_at).
 */
export const fetchNewsSafe = async ({ limit = 50, includeAllStatuses = false } = {}) => {
  const extendedSelect = 'id, title, title_ne, body, body_ne, kind, date, priority, status, deadline, expires_at, created_at';
  let q = supabase.from('news').select(extendedSelect).order('date', { ascending: false });
  if (!includeAllStatuses) {
    q = q.or('status.is.null,status.eq.published');
  }
  if (limit) q = q.limit(limit);

  const res = await q;
  if (!res.error) return res;

  if (isMissingSchemaError(res.error)) {
    let fallbackQ = supabase
      .from('news')
      .select('id, title, title_ne, body, body_ne, kind, date, created_at')
      .order('date', { ascending: false });
    if (limit) fallbackQ = fallbackQ.limit(limit);
    return fallbackQ;
  }

  return res;
};
