import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLocation } from "wouter";
import {
  categoriesInUse,
  createInitialStore,
  FeedItem,
  normalizeCategory,
  NoteItem,
  ReplyItem,
  StoryItem,
  UserState,
  ViewName,
} from "@/lib/zoidData";
import {
  ACCOUNT_ALREADY_EXISTS_MESSAGE,
  AuthServiceError,
  backgroundToCover,
  getRestoredCurrentUser,
  requestPasswordReset,
  signInWithGoogle,
  signInWithPassword,
  signOut as signOutFromBackend,
  signUpWithPassword,
  sportsFromAccount,
  stashPendingSports,
  takePendingSports,
  toUserState,
  updatePassword,
  type BackendCurrentUser,
} from "@/lib/authService";
import {
  updateCurrentProfile,
  updateFavoriteSports,
  uploadProfileImage,
  type UpdateProfileInput,
} from "@/lib/profileService";
import { getSupabaseClient } from "@/lib/supabaseClient";
import { toastDurationMs, type ToastData } from "@/components/prototype/Toast";

export type AuthMode = false | "in" | "up";
export type GuestView = "landing" | "archives" | "story" | "note";

export interface OnboardingState {
  step: 1 | 2 | 3;
  name: string;
  tag: string;
  email: string;
  pw: string;
  pw2: string;
  sports: string[];
  err: string;
}

export interface EditProfileDraft {
  name: string;
  /** Username without the leading "@". */
  username: string;
  bio: string;
  cover: string;
  avatar: string | null;
  /** Sports picked in the edit panel (saved with the profile). */
  sports: string[];
  /** Newly picked image files waiting to upload on save. */
  avatarFile?: File | null;
  coverFile?: File | null;
  /** Data-URL previews for the newly picked files above. */
  avatarPreview?: string | null;
  coverPreview?: string | null;
}

export interface WriteDraft {
  t: string;
  s: string;
  cat: string;
  b: string;
}

interface ZoidContextValue {
  signed: boolean;
  /** False until the initial session restore settles; render nothing before that to avoid flashing the signed-out landing page on reload. */
  authReady: boolean;
  /**
   * True while post/story content is being fetched. Content is still
   * local demo data today, so this only pulses briefly on "Load more";
   * when backend fetching lands (posts/archives items) it will wrap the
   * real requests and drive the skeleton placeholders.
   */
  loadingContent: boolean;
  /** Brief busy pulse for the "Load more" buttons while content is local. */
  loadingMore: boolean;
  /** Trigger the brief "Load more" busy pulse (see loadingMore). */
  pulseLoadingMore: () => void;
  /** Run an async load with the shared loading state switched on. */
  withLoading: <T>(fn: () => Promise<T>) => Promise<T>;
  setSigned: React.Dispatch<React.SetStateAction<boolean>>;
  guestView: GuestView;
  setGuestView: React.Dispatch<React.SetStateAction<GuestView>>;
  view: ViewName;
  idx: number;
  /** Communities feed filter (independent of the archives filter). */
  communityCat: string;
  setCommunityCat: (cat: string) => void;
  /** Archives filter (independent of the communities filter). */
  archiveCat: string;
  setArchiveCat: (cat: string) => void;
  /** Category chosen in the community composer for the next post. */
  postCat: string;
  setPostCat: (cat: string) => void;
  /** Categories present in current content (sports list + any extras). */
  dynamicCats: string[];
  authMode: AuthMode;
  setAuthMode: (mode: AuthMode) => void;
  ptab: "notes" | "archives";
  setPtab: (tab: "notes" | "archives") => void;
  slide: number;
  setSlide: (slide: number) => void;
  draft: string;
  setDraft: (draft: string) => void;
  pimg: string | null;
  setPimg: (img: string | null) => void;
  plink: string | null;
  setPlink: (link: string | null) => void;
  emo: boolean;
  setEmo: React.Dispatch<React.SetStateAction<boolean>>;
  show: number;
  setShow: React.Dispatch<React.SetStateAction<number>>;
  rd: string;
  setRd: (rd: string) => void;
  rt: number | null;
  setRt: (rt: number | null) => void;
  edit: boolean;
  setEdit: (edit: boolean) => void;
  ed: EditProfileDraft | null;
  setEd: React.Dispatch<React.SetStateAction<EditProfileDraft | null>>;
  settings: { n: boolean; d: boolean };
  toggleSetting: (key: "n" | "d") => void;
  dark: boolean;
  toggleDark: () => void;
  sports: string[];
  w: WriteDraft;
  setW: React.Dispatch<React.SetStateAction<WriteDraft>>;
  ob: OnboardingState;
  setOb: React.Dispatch<React.SetStateAction<OnboardingState>>;
  confirmNoticeEmail: string | null;
  dismissConfirmNotice: () => void;
  user: UserState;
  notes: NoteItem[];
  stories: StoryItem[];
  reg: Record<number, FeedItem>;
  toastMessage: string | null;
  toastData: ToastData | null;
  toastLeaving: boolean;
  authorName: (o: { a: string; me?: boolean }) => string;
  rank: <T extends { sp?: string; cat?: string }>(list: T[]) => T[];
  auth: (m: "in" | "up") => void;
  signIn: (email?: string, password?: string) => Promise<boolean>;
  signInGoogle: () => Promise<void>;
  signOut: () => void;
  requestReset: (email: string) => Promise<boolean>;
  isRecovering: boolean;
  completeRecovery: (password: string, confirm: string) => Promise<boolean>;
  nextStep: () => Promise<void>;
  toggleSport: (sport: string) => void;
  openEdit: () => void;
  saveProfile: () => Promise<void>;
  savingProfile: boolean;
  go: (v: ViewName, id?: number) => void;
  openItem: (id: number) => void;
  lk: (id: number) => void;
  addReply: (id: number) => void;
  share: () => void;
  toast: (m: string) => void;
  post: () => void;
  publish: () => void;
}

const ZoidPrototypeContext = createContext<ZoidContextValue | null>(null);

const initialOb = (): OnboardingState => ({
  step: 1,
  name: "",
  tag: "",
  email: "",
  pw: "",
  pw2: "",
  sports: [],
  err: "",
});

function viewToPath(v: ViewName, id?: number): string {
  switch (v) {
    case "communities":
      return "/communities";
    case "archives":
      return "/archives";
    case "story":
      return `/archives/${id || 0}`;
    case "write":
      return "/archives/new";
    case "events":
      return "/events";
    case "profile":
      return "/profile";
    case "more":
      return "/more";
    case "settings":
      return "/more/settings";
    case "about":
      return "/more/about";
    case "note":
      return `/note/${id || 0}`;
  }
}

/** Inverse of viewToPath: the view (and item index) a URL path represents, or null for "/" / unknown paths. */
function pathToView(pathname: string): { view: ViewName; idx: number } | null {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (clean === "/communities") return { view: "communities", idx: 0 };
  if (clean === "/archives") return { view: "archives", idx: 0 };
  if (clean === "/archives/new") return { view: "write", idx: 0 };
  if (clean === "/events") return { view: "events", idx: 0 };
  if (clean === "/profile") return { view: "profile", idx: 0 };
  if (clean === "/more") return { view: "more", idx: 0 };
  if (clean === "/more/settings") return { view: "settings", idx: 0 };
  if (clean === "/more/about") return { view: "about", idx: 0 };
  const story = clean.match(/^\/archives\/(\d+)$/);
  if (story) return { view: "story", idx: Number(story[1]) || 0 };
  const note = clean.match(/^\/note\/(\d+)$/);
  if (note) return { view: "note", idx: Number(note[1]) || 0 };
  return null;
}

export const ZoidPrototypeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const initial = useMemo(() => createInitialStore(), []);
  const nextIdRef = useRef<number>(initial.nextId);
  const regRef = useRef<Record<number, FeedItem>>(initial.REG);
  const toastTimerRef = useRef<number | null>(null);
  const toastFadeTimerRef = useRef<number | null>(null);

  const [, setLocation] = useLocation();

  const [signed, setSigned] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [loadingContent, setLoadingContent] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [guestView, setGuestView] = useState<GuestView>("landing");
  const [view, setView] = useState<ViewName>("communities");
  const [idx, setIdx] = useState(0);
  const [communityCat, setCommunityCat] = useState("All");
  const [archiveCat, setArchiveCat] = useState("All");
  const [postCat, setPostCat] = useState("Football");
  const [authMode, setAuthMode] = useState<AuthMode>(false);
  const [ptab, setPtab] = useState<"notes" | "archives">("notes");
  const [slide, setSlide] = useState(0);
  const [draft, setDraft] = useState("");
  const [pimg, setPimg] = useState<string | null>(null);
  const [plink, setPlink] = useState<string | null>(null);
  const [emo, setEmo] = useState(false);
  const [show, setShow] = useState(12);
  const [rd, setRd] = useState("");
  const [rt, setRt] = useState<number | null>(null);
  const [edit, setEdit] = useState(false);
  const [ed, setEd] = useState<EditProfileDraft | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [settings, setSettings] = useState({ n: true, d: false });
  const [dark, setDark] = useState(true);
  const [sports, setSports] = useState<string[]>([]);
  const [w, setW] = useState<WriteDraft>({ t: "", s: "", cat: "Football", b: "" });
  const [ob, setOb] = useState<OnboardingState>(initialOb);
  const [confirmNoticeEmail, setConfirmNoticeEmail] = useState<string | null>(null);
  const [isRecovering, setIsRecovering] = useState(false);
  const [user, setUser] = useState<UserState>(initial.initialUser);
  const [notes, setNotes] = useState<NoteItem[]>(initial.NOTES);
  const [stories, setStories] = useState<StoryItem[]>(initial.STORIES);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastData, setToastData] = useState<ToastData | null>(null);
  const [toastLeaving, setToastLeaving] = useState(false);
  const [, setVersion] = useState(0);

  const bump = useCallback(() => setVersion((v) => v + 1), []);

  // Apply a loaded account's sports to local state. When the account
  // has no sports saved yet but onboarding picks are stashed (email
  // confirmation flow), flush them to the backend once and use them.
  const applyAccountSports = useCallback(async (account: BackendCurrentUser) => {
    const saved = sportsFromAccount(account, []);
    if (saved.length === 0) {
      const pending = takePendingSports(account.email);
      if (pending && pending.length > 0) {
        try {
          const updated = await updateFavoriteSports(pending);
          setSports(sportsFromAccount(updated, pending));
          return;
        } catch {
          // Keep the picks locally; they will be offered again on the
          // next sign-in via the stash if this save keeps failing.
          stashPendingSports(account.email ?? "", pending);
          setSports(pending);
          return;
        }
      }
    }
    setSports((prev) => sportsFromAccount(account, prev));
  }, []);

  const withLoading = useCallback(async <T,>(fn: () => Promise<T>): Promise<T> => {
    setLoadingContent(true);
    try {
      return await fn();
    } finally {
      setLoadingContent(false);
    }
  }, []);

  // "Load more" over local demo data: show a brief honest busy state on
  // the button. When backend pagination lands this becomes the real
  // fetch (wrapped in withLoading above) and the button spinner stays.
  const pulseLoadingMore = useCallback(() => {
    setLoadingMore(true);
    window.setTimeout(() => setLoadingMore(false), 450);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);

  // Restore an existing Supabase session (and backend profile) on load.
  useEffect(() => {
    let cancelled = false;
    getRestoredCurrentUser()
      .then((account) => {
        if (cancelled) return;
        if (!account) {
          // Signed out: honor public deep links (/archives, a story,
          // a note) instead of always showing the landing home.
          const guest = pathToView(window.location.pathname);
          if (guest?.view === "archives") setGuestView("archives");
          if (guest?.view === "story") {
            setGuestView("story");
            setIdx(guest.idx);
          }
          if (guest?.view === "note") {
            setGuestView("note");
            setIdx(guest.idx);
          }
          return;
        }
        setUser((prev) => toUserState(account, prev));
        setSigned(true);
        void applyAccountSports(account);
        // Reload: stay on the exact page the URL names (e.g. /profile,
        // /archives, /archives/3) instead of falling back to the default
        // "communities" view. "/" or unknown paths keep the default view.
        const restored = pathToView(window.location.pathname);
        if (restored) {
          setView(restored.view);
          setIdx(restored.idx);
        }
      })
      .catch(() => {
        /* stay signed out */
      })
      .finally(() => {
        if (!cancelled) setAuthReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [applyAccountSports]);

  // Password-recovery link landed: Supabase creates a session and
  // fires PASSWORD_RECOVERY. Show the set-new-password view until
  // the user submits (or the session is consumed by sign-out).
  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const { data: subscription } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === "PASSWORD_RECOVERY") setIsRecovering(true);
        if (event === "SIGNED_OUT") setIsRecovering(false);
        // OAuth (e.g. Google) redirect back creates a session here.
        // Load the backend profile and enter the app, unless this is
        // the recovery session (handled by the set-password view).
        if (event === "SIGNED_IN" && session && !isRecovering) {
          void getRestoredCurrentUser()
            .then((account) => {
              if (!account) return;
              setUser((prev) => toUserState(account, prev));
              setSigned(true);
              void applyAccountSports(account);
              setAuthMode(false);
              // OAuth returns to the URL we left from: honor it (no
              // forced redirect to /communities).
              const restored = pathToView(window.location.pathname);
              if (restored) {
                setView(restored.view);
                setIdx(restored.idx);
              }
            })
            .catch(() => undefined)
            .finally(() => setAuthReady(true));
        }
      }
    );
    return () => subscription.subscription.unsubscribe();
  }, [isRecovering, applyAccountSports]);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (!signed && !authMode) {
        setSlide((s) => 1 - s);
      }
    }, 5000);
    return () => window.clearInterval(id);
  }, [signed, authMode]);

  const toast = useCallback(
    (m: string, action?: ToastData["action"]) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    if (toastFadeTimerRef.current !== null) {
      window.clearTimeout(toastFadeTimerRef.current);
    }
    setToastMessage(m);
    setToastData({ id: Date.now() + Math.random(), message: m, action });
    setToastLeaving(false);
    // Stay up long enough to read (scales with message length), then
    // fade out slowly before unmounting.
    toastTimerRef.current = window.setTimeout(() => {
      setToastLeaving(true);
      toastTimerRef.current = null;
      toastFadeTimerRef.current = window.setTimeout(() => {
        setToastData(null);
        setToastMessage(null);
        setToastLeaving(false);
        toastFadeTimerRef.current = null;
      }, 650);
      // Action toasts (e.g. failed-save Retry) stay until tapped or
      // replaced, so the user isn't rushed.
    }, action ? Math.max(toastDurationMs(m), 12000) : toastDurationMs(m));
    },
    []
  );

  const authorName = useCallback(
    (o: { a: string; me?: boolean }) => (o.me ? user.name : o.a),
    [user.name]
  );

  const rank = useCallback(
    <T extends { sp?: string; cat?: string }>(list: T[]): T[] => {
      if (!sports.length) return list;
      return [...list].sort((a, b) => {
        const bMatch = sports.includes((b.sp || b.cat) ?? "") ? 1 : 0;
        const aMatch = sports.includes((a.sp || a.cat) ?? "") ? 1 : 0;
        return bMatch - aMatch;
      });
    },
    [sports]
  );

  const auth = useCallback((m: "in" | "up") => {
    setAuthMode(m);
  }, []);

  const go = useCallback(
    (v: ViewName, id?: number) => {
      if (!signed) {
        if (v === "archives") {
          setGuestView("archives");
          setRt(null);
          setRd("");
          setLocation("/archives");
          window.scrollTo(0, 0);
          return;
        }
        if (v === "story") {
          setGuestView("story");
          setIdx(id || 0);
          setRt(null);
          setRd("");
          setLocation(`/archives/${id || 0}`);
          window.scrollTo(0, 0);
          return;
        }
        if (v === "note") {
          setGuestView("note");
          setIdx(id || 0);
          setRt(null);
          setRd("");
          setLocation(`/note/${id || 0}`);
          window.scrollTo(0, 0);
          return;
        }
        if (v === "communities") {
          setGuestView("landing");
          setRt(null);
          setRd("");
          setLocation("/");
          window.scrollTo(0, 0);
          return;
        }
        auth("up");
        return;
      }
      setView(v);
      setIdx(id || 0);
      setRt(null);
      setRd("");
      setLocation(viewToPath(v, id));
      window.scrollTo(0, 0);
    },
    [signed, setLocation, auth]
  );

  const signIn = useCallback(
    async (email?: string, password?: string): Promise<boolean> => {
      const cleanEmail = email?.trim() ?? "";
      if (!cleanEmail || !password) {
        toast("Enter your email and password.");
        return false;
      }
      try {
        const account = await signInWithPassword({ email: cleanEmail, password });
        setUser((prev) => toUserState(account, prev));
        await applyAccountSports(account);
      } catch (err) {
        toast(err instanceof AuthServiceError ? err.message : "Sign-in failed. Please try again.");
        return false;
      }
      setSigned(true);
      setAuthMode(false);
      setView("communities");
      setLocation("/communities");
      window.scrollTo(0, 0);
      return true;
    },
    [setLocation, toast]
  );

  const signInGoogle = useCallback(async (): Promise<void> => {
    try {
      // Redirects the browser to Google; on return the SIGNED_IN
      // listener above loads the profile and enters the app.
      await signInWithGoogle();
    } catch (err) {
      toast(
        err instanceof AuthServiceError
          ? err.message
          : "Google sign-in failed. Please try again."
      );
    }
  }, [toast]);

  const signOut = useCallback(() => {
    // Clear local auth state immediately (and reset the profile to
    // the signed-out defaults so nothing from this account lingers),
    // then revoke the Supabase session in the background.
    setSigned(false);
    setIsRecovering(false);
    setUser(initial.initialUser);
    setSports([]);
    setConfirmNoticeEmail(null);
    setGuestView("landing");
    setView("communities");
    setLocation("/");
    window.scrollTo(0, 0);
    void signOutFromBackend().catch(() => undefined);
  }, [setLocation]);

  const requestReset = useCallback(
    async (email: string): Promise<boolean> => {
      const cleanEmail = email.trim();
      if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
        toast("Enter a valid email address.");
        return false;
      }
      try {
        await requestPasswordReset(cleanEmail);
      } catch (err) {
        toast(
          err instanceof AuthServiceError
            ? err.message
            : "Could not send the reset email. Please try again."
        );
        return false;
      }
      setConfirmNoticeEmail(cleanEmail);
      return true;
    },
    [toast]
  );

  const completeRecovery = useCallback(
    async (password: string, confirm: string): Promise<boolean> => {
      if (password.length < 6) {
        toast("Password needs at least 6 characters.");
        return false;
      }
      if (password !== confirm) {
        toast("Passwords do not match.");
        return false;
      }
      try {
        await updatePassword(password);
      } catch (err) {
        toast(
          err instanceof AuthServiceError
            ? err.message
            : "Could not update your password. Please try again."
        );
        return false;
      }
      setIsRecovering(false);
      // The recovery session is a real session: load the profile and
      // enter the app, same as a normal sign-in.
      const account = await getRestoredCurrentUser().catch(() => null);
      if (account) {
        setUser((prev) => toUserState(account, prev));
        await applyAccountSports(account);
      }
      setSigned(true);
      setAuthMode(false);
      setView("communities");
      setLocation("/communities");
      window.scrollTo(0, 0);
      toast("Password updated. Welcome back to ZOID.");
      return true;
    },
    [setLocation, toast, applyAccountSports]
  );

  const toggleSport = useCallback((sport: string) => {
    setOb((prev) => {
      const exists = prev.sports.includes(sport);
      const nextSports = exists
        ? prev.sports.filter((s) => s !== sport)
        : [...prev.sports, sport];
      return { ...prev, sports: nextSports };
    });
  }, []);

  const nextStep = useCallback(async (): Promise<void> => {
    let err = "";
    if (ob.step === 1) {
      if (!ob.name.trim() || !ob.tag.trim().replace(/^@*/, "")) {
        err = "Add your name and a user tag.";
      }
    } else if (ob.step === 2) {
      if (!/^\S+@\S+\.\S+$/.test(ob.email.trim())) {
        err = "Enter a valid email.";
      } else if (ob.pw.length < 6) {
        err = "Password needs at least 6 characters.";
      } else if (ob.pw !== ob.pw2) {
        err = "Passwords do not match.";
      }
    } else if (!ob.sports.length) {
      err = "Pick at least one sport.";
    }

    if (err) {
      setOb((prev) => ({ ...prev, err }));
      return;
    }

    if (ob.step < 3) {
      setOb((prev) => ({ ...prev, err: "", step: (prev.step + 1) as 1 | 2 | 3 }));
      return;
    }

    try {
      const result = await signUpWithPassword({
        name: ob.name.trim(),
        tag: ob.tag.trim(),
        email: ob.email.trim(),
        password: ob.pw,
      });
      if (result.status === "already-exists") {
        setOb((prev) => ({ ...prev, err: ACCOUNT_ALREADY_EXISTS_MESSAGE }));
        return;
      }
      const pickedSports = ob.sports.slice();
      setSports(pickedSports);
      setOb(initialOb());
      if (result.status === "confirmation-required") {
        // No session yet: stash the picks so the first sign-in after
        // confirming the email saves them to the backend.
        stashPendingSports(result.email, pickedSports);
        setConfirmNoticeEmail(result.email);
        return;
      }
      // Signed in right away: save the picks now. A failure here
      // (e.g. the backend predates Item 3) must not block entry —
      // the picks stay applied locally for this session and the
      // member can re-save them from Edit profile.
      try {
        const updated = await updateFavoriteSports(pickedSports);
        setUser((prev) => toUserState(updated, prev));
        setSports(sportsFromAccount(updated, pickedSports));
      } catch {
        /* local picks already applied above */
        setUser((prev) => toUserState(result.user, prev));
      }
      setSigned(true);
      setAuthMode(false);
      setView("communities");
      setLocation("/communities");
      window.scrollTo(0, 0);
    } catch (signUpErr) {
      setOb((prev) => ({
        ...prev,
        err:
          signUpErr instanceof AuthServiceError
            ? signUpErr.message
            : "Could not create your account. Please try again.",
      }));
    }
  }, [ob, setLocation]);

  const dismissConfirmNotice = useCallback(() => {
    setConfirmNoticeEmail(null);
    setAuthMode(false);
  }, []);

  const openEdit = useCallback(() => {
    setEd({
      name: user.name,
      username: user.tag.replace(/^@+/, ""),
      bio: user.bio,
      cover: user.cover,
      avatar: user.avatar,
      sports: sports.slice(),
    });
    setEdit(true);
  }, [user, sports]);

  // Latest saveProfile for the Retry action (avoids stale closures).
  // Declared before saveProfile so the retry callback can reference it.
  const saveProfileRef = useRef<() => Promise<void>>(async () => undefined);

  const saveProfile = useCallback(async () => {
    if (!ed) return;
    if (savingProfile) return;
    const displayName = ed.name.trim();
    if (!displayName) {
      toast("Add your name.");
      return;
    }
    if (ed.bio.length > 500) {
      toast("Bio needs to be 500 characters or fewer.");
      return;
    }
    const username = ed.username.trim().replace(/^@+/, "").toLowerCase();
    if (!/^[a-z0-9_]{3,30}$/.test(username)) {
      toast("Username needs 3–30 characters: letters, numbers and underscores only.");
      return;
    }
    setSavingProfile(true);
    try {
      const input: UpdateProfileInput = {
        displayName,
        bio: ed.bio,
      };
      // Sports are saved with the profile only when the picks changed,
      // so an untouched save never rewrites the stored preferences.
      const sportsChanged =
        ed.sports.length !== sports.length ||
        ed.sports.some((s) => !sports.includes(s));
      if (sportsChanged) input.favoriteSports = ed.sports.slice();
      if (username !== user.tag.replace(/^@+/, "").toLowerCase()) {
        input.username = username;
      }
      // Upload newly picked images first; the backend verifies the
      // stored objects before saving the returned public URLs. If an
      // upload succeeds but the profile update then fails, the uploaded
      // URL is kept in the draft (avatarPreview/coverPreview) so a
      // Retry reuses the same file instead of uploading a duplicate —
      // and the backend deletes it if the retry also fails.
      if (ed.avatarFile) {
        const uploaded = ed.avatarPreview && /^https?:\/\//.test(ed.avatarPreview)
          ? ed.avatarPreview
          : await uploadProfileImage(ed.avatarFile, "avatars");
        if (uploaded !== ed.avatarPreview) {
          setEd((prev) => (prev ? { ...prev, avatarPreview: uploaded } : prev));
        }
        input.avatarUrl = uploaded;
      } else if (ed.avatar === null) {
        // Removed in the edit panel: empty string tells the backend to
        // clear the avatar and delete the old uploaded file.
        if (user.avatar) input.avatarUrl = "";
      } else if (ed.avatar !== user.avatar) {
        input.avatarUrl = ed.avatar;
      }
      if (ed.coverFile) {
        const uploaded = ed.coverPreview && /^https?:\/\//.test(ed.coverPreview)
          ? ed.coverPreview
          : await uploadProfileImage(ed.coverFile, "covers");
        if (uploaded !== ed.coverPreview) {
          setEd((prev) => (prev ? { ...prev, coverPreview: uploaded } : prev));
        }
        input.cover = uploaded;
      } else {
        const nextCover = backgroundToCover(ed.cover);
        const currentCover = backgroundToCover(user.cover);
        if (nextCover !== currentCover) input.cover = nextCover;
      }
      const account = await updateCurrentProfile(input);
      setUser((prev) => toUserState(account, prev));
      if (sportsChanged) {
        setSports(sportsFromAccount(account, ed.sports));
      }
      setEdit(false);
      toast("Profile saved.");
    } catch (err) {
      // Failed save: nothing is applied. The displayed profile (`user`)
      // is only ever updated from a successful backend response above,
      // and the edit panel stays open with all edits (including picked
      // image files) intact so the user can retry or cancel. The old
      // saved avatar/cover files are untouched on the server too —
      // they are only deleted after a successful update.
      const detail =
        err instanceof AuthServiceError
          ? err.message
          : "Could not save your profile. Please try again.";
      toast(`Nothing was saved. ${detail} Your changes are still here — tap Retry to try again, or Cancel to discard them.`, {
        label: "Retry",
        onClick: () => {
          void saveProfileRef.current();
        },
      });
    } finally {
      setSavingProfile(false);
    }
  }, [ed, savingProfile, user, sports, toast]);
  saveProfileRef.current = saveProfile;

  const openItem = useCallback(
    (id: number) => {
      const item = regRef.current[id];
      if (!item) return;
      go(item.k === "s" ? "story" : "note", id);
    },
    [go]
  );

  const lk = useCallback(
    (id: number) => {
      if (!signed) {
        auth("up");
        return;
      }
      const item = regRef.current[id];
      if (!item) return;
      item.liked = !item.liked;
      item.l += item.liked ? 1 : -1;
      bump();
    },
    [signed, auth, bump]
  );

  const addReply = useCallback(
    (id: number) => {
      if (!signed) {
        auth("up");
        return;
      }
      const t = rd.trim();
      if (!t) return;
      const parent = regRef.current[id];
      if (!parent) return;
      const newReply: ReplyItem = {
        id: ++nextIdRef.current,
        k: "r",
        a: user.name,
        c: user.c,
        t,
        l: 0,
        liked: false,
        me: true,
        replies: [],
      };
      regRef.current[newReply.id] = newReply;
      parent.replies = [...parent.replies, newReply];
      setRd("");
      setRt(null);
      bump();
    },
    [signed, auth, rd, user.name, user.c, bump]
  );

  const share = useCallback(() => {
    try {
      navigator.clipboard.writeText(window.location.href);
    } catch {
      /* ignore */
    }
    toast("Link copied");
  }, [toast]);

  const post = useCallback(() => {
    const t = draft.trim();
    if (!t && !pimg) return;
    const newNote: NoteItem = {
      id: ++nextIdRef.current,
      k: "n",
      me: true,
      a: user.name,
      c: user.c,
      t,
      sp: normalizeCategory(postCat),
      l: 0,
      liked: false,
      replies: [],
    };
    if (pimg) newNote.photo = pimg;
    if (plink && plink.trim()) {
      const u = plink.trim();
      newNote.e = [u.replace(/^https?:\/\//, "").split("/")[0], u];
    }
    regRef.current[newNote.id] = newNote;
    setNotes((prev) => [newNote, ...prev]);
    setDraft("");
    setPimg(null);
    setPlink(null);
    setEmo(false);
  }, [draft, pimg, plink, postCat, user.name, user.c]);

  const publish = useCallback(() => {
    if (!w.t.trim() || !w.b.trim()) {
      toast("Add a title and your story");
      return;
    }
    const ps = w.b.split(/\n+/);
    const newStory: StoryItem = {
      id: ++nextIdRef.current,
      k: "s",
      me: true,
      t: w.t,
      s: w.s,
      a: user.name,
      c: user.c,
      d: "Dec 16",
      cat: normalizeCategory(w.cat),
      l: 0,
      liked: false,
      min: Math.max(1, Math.round(w.b.split(/\s+/).length / 200)),
      body: ps,
      replies: [],
    };
    regRef.current[newStory.id] = newStory;
    setStories((prev) => [newStory, ...prev]);
    setW({ t: "", s: "", cat: "Football", b: "" });
    go("archives");
  }, [w, user.name, user.c, toast, go]);

  const toggleSetting = useCallback((key: "n" | "d") => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const toggleDark = useCallback(() => {
    setDark((prev) => !prev);
  }, []);

  const value: ZoidContextValue = {
    signed,
    authReady,
    loadingContent,
    loadingMore,
    pulseLoadingMore,
    withLoading,
    setSigned,
    guestView,
    setGuestView,
    view,
    idx,
    communityCat,
    setCommunityCat,
    archiveCat,
    setArchiveCat,
    postCat,
    setPostCat,
    dynamicCats: categoriesInUse([
      ...notes.map((n) => n.sp),
      ...stories.map((s) => s.cat),
    ]),
    authMode,
    setAuthMode,
    ptab,
    setPtab,
    slide,
    setSlide,
    draft,
    setDraft,
    pimg,
    setPimg,
    plink,
    setPlink,
    emo,
    setEmo,
    show,
    setShow,
    rd,
    setRd,
    rt,
    setRt,
    edit,
    setEdit,
    ed,
    setEd,
    settings,
    toggleSetting,
    dark,
    toggleDark,
    sports,
    w,
    setW,
    ob,
    setOb,
    confirmNoticeEmail,
    dismissConfirmNotice,
    user,
    notes,
    stories,
    reg: regRef.current,
    toastMessage,
    toastData,
    toastLeaving,
    authorName,
    rank,
    auth,
    signIn,
    signInGoogle,
    signOut,
    requestReset,
    isRecovering,
    completeRecovery,
    nextStep,
    toggleSport,
    openEdit,
    saveProfile,
    savingProfile,
    go,
    openItem,
    lk,
    addReply,
    share,
    toast,
    post,
    publish,
  };

  return (
    <ZoidPrototypeContext.Provider value={value}>
      {children}
    </ZoidPrototypeContext.Provider>
  );
};

export function useZoid(): ZoidContextValue {
  const ctx = useContext(ZoidPrototypeContext);
  if (!ctx) {
    throw new Error("useZoid must be used inside ZoidPrototypeProvider");
  }
  return ctx;
}
