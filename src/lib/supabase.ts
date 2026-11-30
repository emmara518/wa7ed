import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Public Supabase configuration for the browser.
 *
 * Only the project URL and the anon/publishable key belong here. They are
 * intentionally public and protected by Row Level Security. NEVER add a
 * service-role key to a VITE_ variable or to any client bundle.
 */
const rawUrl = String(import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const rawAnonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

function isValidHttpUrl(value: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Optional convenience prefill for the admin email field. The admin still has
 * to enter the password; no credentials are stored in the bundle.
 */
export const ADMIN_EMAIL = String(
  import.meta.env.VITE_ADMIN_EMAIL ?? ''
).trim();

function createSupabaseClient(): SupabaseClient | null {
  if (!isValidHttpUrl(rawUrl) || rawAnonKey.length === 0) return null;

  try {
    return createClient(rawUrl, rawAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        // The app uses hash routing (#/admin), so never parse auth tokens from
        // the URL hash automatically.
        detectSessionInUrl: false,
        storageKey: 'wa7ed_supabase_auth',
      },
    });
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error(
        '[wa7ed] Supabase client could not be created; using local/static mode.',
        error
      );
    }
    return null;
  }
}

export const supabase = createSupabaseClient();

/**
 * True only when a usable client exists. When false, the app stays on the
 * local Express API (development/self-hosted) or the static menu.
 */
export const isSupabaseConfigured = supabase !== null;

/** Throws a developer-facing error if a Supabase code path is misused. */
export function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
    );
  }
  return supabase;
}
