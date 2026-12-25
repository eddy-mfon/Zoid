/* ZOID — Accounts service: Supabase Auth + backend session profile */
import { SPORTS, type UserState } from "@/lib/zoidData";
import { API_BASE_URL, getSupabaseClient, isSupabaseConfigured } from "@/lib/supabaseClient";

/** Shape returned by `GET /api/v1/auth/me` (backend AuthService.getCurrentUser). */
export interface BackendCurrentUser {
  id: string;
  email: string | null;
  role: string;
  username: string | null;
  displayName: string | null;
  avatarUrl: string | null;
  coverUrl?: string | null;
  bio: string | null;
  phone: string | null;
  location: string | null;
  specialty: string | null;
  /**
   * Sports the member follows (Item 3), owner-only. Optional because
   * an older deployed backend may not send it yet; treat a missing
   * field as "unknown", never as "no sports picked".
   */
  favoriteSports?: string[];
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export type SignUpResult =
  | { status: "signed-in"; user: BackendCurrentUser }
  | { status: "confirmation-required"; email: string }
  | { status: "already-exists"; email: string };

export class AuthServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthServiceError";
  }
}

export const ACCOUNT_ALREADY_EXISTS_MESSAGE =
  "An account with this email already exists. Try signing in instead — if you forgot your password, you can reset it from the sign-in screen.";

function requireClient() {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new AuthServiceError(
      "Accounts are not configured yet. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in frontend/.env (see .env.example)."
    );
  }
  return supabase;
}

function friendlySupabaseError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Incorrect email or password.";
  if (m.includes("email not confirmed"))
    return "Please confirm your email first, then sign in.";
  if (m.includes("user already registered") || m.includes("already exists"))
    return ACCOUNT_ALREADY_EXISTS_MESSAGE;
  if (m.includes("password should be") || m.includes("weak password"))
    return "Password is too weak. Use at least 6 characters.";
  if (m.includes("rate limit") || m.includes("too many requests") || m.includes("email rate limit"))
    return "Too many reset emails requested. Please wait a few minutes, check your inbox and spam folder, then try again.";
  if (m.includes("failed to fetch") || m.includes("network"))
    return "Could not reach the server. Check your connection and try again.";
  return message;
}

async function fetchCurrentUser(accessToken: string): Promise<BackendCurrentUser> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
    });
  } catch {
    throw new AuthServiceError(
      "Could not reach the ZOID server. Check your connection and try again."
    );
  }

  const payload = (await response.json().catch(() => null)) as
    | { data?: BackendCurrentUser; message?: string }
    | null;

  if (!response.ok || !payload?.data) {
    if (response.status === 401) {
      throw new AuthServiceError("Your session has expired. Please sign in again.");
    }
    throw new AuthServiceError(
      payload?.message ?? "Could not load your account. Please try again."
    );
  }
  // Defensive: keep only known sports, canonical casing, no duplicates.
  if (Array.isArray(payload.data.favoriteSports)) {
    payload.data.favoriteSports = normalizeSports(payload.data.favoriteSports);
  }
  return payload.data;
}

export async function signUpWithPassword(input: {
  name: string;
  tag?: string;
  email: string;
  password: string;
}): Promise<SignUpResult> {
  const supabase = requireClient();
  const cleanTag = (input.tag ?? "").trim().replace(/^@+/, "").replace(/\s+/g, "_").toLowerCase();

  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: {
      // The `profiles` row is created by the DB trigger
      // `handle_new_auth_user`, which reads these metadata fields.
      data: {
        display_name: input.name.trim(),
        full_name: input.name.trim(),
        ...(cleanTag ? { username: cleanTag } : {}),
      },
    },
  });
  if (error) throw new AuthServiceError(friendlySupabaseError(error.message));

  // With email confirmation ON, Supabase deliberately returns a fake
  // success (no session, obfuscated identities) for an email that is
  // already registered, to prevent account enumeration. Detect that
  // case so the frontend can tell the user the account already exists.
  const identities = data.user?.identities ?? [];
  if (!data.session && data.user && identities.length === 0) {
    return { status: "already-exists", email: input.email.trim() };
  }

  if (!data.session?.access_token) {
    // Email confirmation is enabled in Supabase Auth settings.
    return { status: "confirmation-required", email: input.email.trim() };
  }
  const user = await fetchCurrentUser(data.session.access_token);
  return { status: "signed-in", user };
}

export async function signInWithPassword(input: {
  email: string;
  password: string;
}): Promise<BackendCurrentUser> {
  const supabase = requireClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: input.email.trim(),
    password: input.password,
  });
  if (error) throw new AuthServiceError(friendlySupabaseError(error.message));
  if (!data.session?.access_token) {
    throw new AuthServiceError("Sign-in did not return a session. Please try again.");
  }
  return fetchCurrentUser(data.session.access_token);
}

/**
 * Start Google OAuth via Supabase. The browser leaves the app to
 * Google, then returns to the app root with a Supabase session —
 * the same session restore used for email sign-in then loads the
 * backend profile. Requires the Google provider to be enabled in
 * Supabase (Authentication → Providers → Google) with a Google
 * OAuth client whose redirect URI is the Supabase callback URL.
 */
export async function signInWithGoogle(): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: window.location.origin,
      queryParams: { access_type: "offline", prompt: "consent" },
    },
  });
  if (error) throw new AuthServiceError(friendlySupabaseError(error.message));
}

/** Send the Supabase password-recovery email. Redirects back to the app root. */
export async function requestPasswordReset(email: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: window.location.origin,
  });
  if (error) throw new AuthServiceError(friendlySupabaseError(error.message));
}

/** Set a new password for the recovery session created from the email link. */
export async function updatePassword(newPassword: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw new AuthServiceError(friendlySupabaseError(error.message));
}

export async function signOut(): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    // Revoke the refresh token server-side (global scope) so the
    // session cannot be restored on another device/browser.
    const { error } = await supabase.auth.signOut({ scope: "global" });
    if (error) throw error;
  } catch {
    // Network/server failure: still clear the local session so this
    // browser is signed out and a refresh cannot silently restore it.
    await supabase.auth.signOut({ scope: "local" }).catch(() => undefined);
  }
}

/** Restore the signed-in account on page load, if a session exists. */
export async function getRestoredCurrentUser(): Promise<BackendCurrentUser | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  const accessToken = data.session?.access_token;
  if (!accessToken) return null;
  try {
    return await fetchCurrentUser(accessToken);
  } catch {
    return null;
  }
}

/**
 * Convert a stored cover value into the CSS `background` shorthand the
 * profile UI already uses: gradient presets pass through unchanged,
 * uploaded covers become a centered cover image, and a missing cover
 * falls back to the frontend default.
 */
export function coverToBackground(
  coverUrl: string | null | undefined,
  fallback: string
): string {
  if (!coverUrl) return fallback;
  if (/^(linear-gradient|radial-gradient|#)/i.test(coverUrl)) return coverUrl;
  return `url(${coverUrl}) center/cover`;
}

/** Inverse of `coverToBackground` for values produced by the edit panel. */
export function backgroundToCover(background: string): string {
  const match = background.match(/^url\((.*)\) center\/cover$/);
  return match ? match[1] : background;
}

/**
 * Map the backend profile onto the existing frontend `UserState` shape.
 * A missing backend cover keeps the current frontend default so the UI
 * renders exactly as before.
 */
export function toUserState(
  account: BackendCurrentUser,
  fallback: UserState
): UserState {
  const joinedDate = account.createdAt ? new Date(account.createdAt) : null;
  const joined =
    joinedDate && !Number.isNaN(joinedDate.getTime())
      ? joinedDate.toLocaleDateString("en-US", { month: "short", year: "numeric" })
      : fallback.joined;

  return {
    ...fallback,
    name: account.displayName?.trim() || fallback.name,
    tag: account.username ? `@${account.username}` : fallback.tag,
    // New accounts have no bio yet: show empty, never a fallback bio.
    bio: account.bio ?? "",
    // A null avatarUrl from the backend means the user removed their
    // avatar: respect it instead of resurrecting the fallback avatar.
    // (The fallback only applies while account data is incomplete,
    // e.g. a signup response without an avatar field.)
    avatar:
      account.avatarUrl !== undefined ? account.avatarUrl : fallback.avatar,
    // A cleared cover (coverUrl: null) falls back to the default cover
    // for display; a missing field keeps the current cover.
    cover:
      account.coverUrl !== undefined
        ? coverToBackground(account.coverUrl, fallback.cover)
        : fallback.cover,
    joined,
    email: account.email ?? fallback.email,
  };
}

/** Canonicalize a sports list against the supported SPORTS names. */
function normalizeSports(values: string[]): string[] {
  const known = new Map(SPORTS.map(([name]) => [name.toLowerCase(), name]));
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of values) {
    if (typeof value !== "string") continue;
    const name = known.get(value.trim().replace(/\s+/g, " ").toLowerCase());
    if (name && !seen.has(name)) {
      seen.add(name);
      result.push(name);
    }
  }
  return result;
}

/**
 * Sports to use after loading an account: the backend list when the
 * field is present (possibly empty — the member cleared or never
 * picked any), otherwise keep the current local picks so an older
 * backend never wipes a fresh signup's selections.
 */
export function sportsFromAccount(
  account: BackendCurrentUser,
  fallback: string[]
): string[] {
  return Array.isArray(account.favoriteSports)
    ? normalizeSports(account.favoriteSports)
    : fallback;
}

/**
 * Pending onboarding sports (Item 3): when email confirmation is on,
 * signup returns no session, so the picks are stashed locally keyed
 * by email and flushed to the backend on the first sign-in.
 */
const PENDING_SPORTS_KEY = "zoid.pendingSports";

export function stashPendingSports(email: string, sports: string[]): void {
  try {
    const store = JSON.parse(
      window.localStorage.getItem(PENDING_SPORTS_KEY) ?? "{}"
    ) as Record<string, string[]>;
    store[email.trim().toLowerCase()] = normalizeSports(sports);
    window.localStorage.setItem(PENDING_SPORTS_KEY, JSON.stringify(store));
  } catch {
    /* storage unavailable: picks simply won't survive confirmation */
  }
}

export function takePendingSports(email: string | null | undefined): string[] | null {
  if (!email) return null;
  try {
    const key = email.trim().toLowerCase();
    const store = JSON.parse(
      window.localStorage.getItem(PENDING_SPORTS_KEY) ?? "{}"
    ) as Record<string, string[]>;
    const sports = store[key];
    if (!Array.isArray(sports)) return null;
    delete store[key];
    window.localStorage.setItem(PENDING_SPORTS_KEY, JSON.stringify(store));
    return normalizeSports(sports);
  } catch {
    return null;
  }
}
