import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = () => {
  return Boolean(
    supabaseUrl &&
    supabaseUrl.startsWith('https://') &&
    supabaseAnonKey &&
    supabaseAnonKey !== 'anon'
  );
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
  if (typeof error === 'string') return error;
  if (error.message) {
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      return 'Network connection error. Please check your internet connection.';
    }
    return error.message;
  }
  return 'Database operation failed.';
};
