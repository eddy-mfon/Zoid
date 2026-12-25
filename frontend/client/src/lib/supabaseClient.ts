/* ZOID — Browser Supabase client (Accounts) */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * The Nest backend does not expose login/register endpoints. It only
 * verifies Supabase access tokens (see backend `SupabaseAuthGuard` and
 * `GET /api/v1/auth/me`). Registration, login, logout and session
 * refresh therefore happen directly against Supabase Auth from the
 * browser, and the resulting access token is sent to the backend.
 *
 * Configure in `frontend/.env` (see `.env.example`):
 *   VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_API_BASE_URL
 */
const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

export const API_BASE_URL = (
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ??
  "https://zoid-archives.onrender.com/api/v1"
).replace(/\/+$/, "");

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!client) {
    client = createClient(supabaseUrl as string, supabaseAnonKey as string, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return client;
}
