/* ZOID — Profile service: backend profile updates + signed image uploads */
import { AuthServiceError, type BackendCurrentUser } from "@/lib/authService";
import { API_BASE_URL, getSupabaseClient } from "@/lib/supabaseClient";

/** Fields the signed-in member may edit via `PATCH /profiles/me`. */
export interface UpdateProfileInput {
  username?: string;
  displayName?: string;
  /**
   * Canonical public URL of a server-issued `avatars/...` upload,
   * or "" to remove the avatar (backend clears it and deletes the
   * previously uploaded file from Storage).
   */
  avatarUrl?: string;
  /** A gradient preset, an uploaded `covers/...` public URL, or "" to clear. */
  cover?: string;
  bio?: string;
  /**
   * Sports the member follows (Item 3): canonical names from the
   * frontend SPORTS list. An empty array clears the preferences.
   * The backend validates every entry against its supported list.
   */
  favoriteSports?: string[];
}

export type ProfileImagePurpose = "avatars" | "covers";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

async function getAccessToken(): Promise<string> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new AuthServiceError(
      "Accounts are not configured yet. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in frontend/.env (see .env.example)."
    );
  }
  const { data } = await supabase.auth.getSession();
  const accessToken = data.session?.access_token;
  if (!accessToken) {
    throw new AuthServiceError("Your session has expired. Please sign in again.");
  }
  return accessToken;
}

function friendlyProfileError(status: number, message?: string): string {
  if (status === 401) return "Your session has expired. Please sign in again.";
  if (status === 409) return "That username is already taken.";
  if (status === 404) return "Your profile could not be found. Please sign in again.";
  // The deployed backend predates profile covers (Item 2): it rejects
  // the `cover` field / `covers` purpose. Say so plainly instead of
  // surfacing the raw validation message.
  if (message && (/property cover\b|cover property|unsupported.*cover|cover.*not.*(supported|exist|allow)/i.test(message) || /property covers?\b/i.test(message))) {
    return "Profile covers aren't available on the server yet. Please try again after the next backend update — your other changes weren't saved either, so please save again then.";
  }
  if (message && /should not exist/i.test(message)) {
    return "That profile option isn't available on the server yet. Please try again after the next backend update.";
  }
  return message ?? "Could not save your profile. Please try again.";
}

/**
 * Save editable profile fields to the backend (`PATCH /profiles/me`)
 * and return the updated account profile.
 */
export async function updateCurrentProfile(
  input: UpdateProfileInput
): Promise<BackendCurrentUser> {
  const accessToken = await getAccessToken();
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/profiles/me`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(input),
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
    throw new AuthServiceError(
      friendlyProfileError(response.status, payload?.message)
    );
  }
  return payload.data;
}

/**
 * Save only the favourite-sports preference (`PATCH /profiles/me`
 * with `favoriteSports`) and return the updated account profile.
 * Used right after signup, before the member has a profile to edit.
 */
export async function updateFavoriteSports(
  favoriteSports: string[]
): Promise<BackendCurrentUser> {
  return updateCurrentProfile({ favoriteSports });
}

/**
 * Upload a profile image through the server-signed flow:
 * `POST /uploads/sign` issues a path in the caller's own folder, the
 * file is uploaded to that signed target, and the canonical public
 * URL is returned for the profile update. The backend re-verifies the
 * stored object (size + image signature) before saving it.
 */
export async function uploadProfileImage(
  file: File,
  purpose: ProfileImagePurpose
): Promise<string> {
  if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    throw new AuthServiceError("Please choose a JPEG, PNG or WebP image.");
  }
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new AuthServiceError(
      "Accounts are not configured yet. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in frontend/.env (see .env.example)."
    );
  }
  const accessToken = await getAccessToken();

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/uploads/sign`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ purpose, contentType: file.type }),
    });
  } catch {
    throw new AuthServiceError(
      "Could not reach the ZOID server. Check your connection and try again."
    );
  }
  const payload = (await response.json().catch(() => null)) as
    | {
        data?: {
          bucket: string;
          path: string;
          token: string;
          maxFileSizeBytes: number;
        };
        message?: string;
      }
    | null;
  if (!response.ok || !payload?.data?.token || !payload.data.path) {
    throw new AuthServiceError(
      friendlyProfileError(response.status, payload?.message)
    );
  }

  const { bucket, path, token, maxFileSizeBytes } = payload.data;
  if (file.size > maxFileSizeBytes) {
    const limitLabel =
      maxFileSizeBytes >= 1024 * 1024
        ? `${Math.round(maxFileSizeBytes / (1024 * 1024))} MiB`
        : `${maxFileSizeBytes} bytes`;
    throw new AuthServiceError(
      `That image is too large. Please choose one no larger than ${limitLabel}.`
    );
  }

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .uploadToSignedUrl(path, token, file, { contentType: file.type });
  if (uploadError) {
    throw new AuthServiceError(
      "The image upload failed. Please try again."
    );
  }

  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}
