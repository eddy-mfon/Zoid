import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { ArrowRight, Bookmark, BookOpen, MessageSquare, Trash2, X } from "lucide-react";
import { INITIAL_STORIES, type ArchiveStory } from "@/lib/archiveStories";
import { INITIAL_POSTS, type CommunityPost } from "@/lib/communityData";

const STORY_BOOKMARKS_KEY = "zoid_archive_bookmarks_v1";
const STORY_LIST_KEY = "zoid_archive_stories_v4";
const POST_BOOKMARKS_KEY = "zoid_community_bookmarks_v1";
const POST_LIST_KEY = "zoid_community_posts_v2";

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function SavedDrawer() {
  const [open, setOpen] = useState(false);
  const [, setLocation] = useLocation();
  const [savedStories, setSavedStories] = useState<ArchiveStory[]>([]);
  const [savedPosts, setSavedPosts] = useState<CommunityPost[]>([]);

  const loadSaved = () => {
    const storyIds = readJson<string[]>(STORY_BOOKMARKS_KEY, []);
    const allStories = readJson<ArchiveStory[]>(STORY_LIST_KEY, INITIAL_STORIES);
    setSavedStories(allStories.filter((s) => storyIds.includes(s.id)));

    const postIds = readJson<string[]>(POST_BOOKMARKS_KEY, []);
    const allPosts = readJson<CommunityPost[]>(POST_LIST_KEY, INITIAL_POSTS);
    setSavedPosts(allPosts.filter((p) => postIds.includes(p.id)));
  };

  useEffect(() => {
    const onOpen = () => {
      loadSaved();
      setOpen(true);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("zoid:open-saved", onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("zoid:open-saved", onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  if (!open) return null;

  const removeStory = (id: string) => {
    const ids = readJson<string[]>(STORY_BOOKMARKS_KEY, []).filter((x) => x !== id);
    localStorage.setItem(STORY_BOOKMARKS_KEY, JSON.stringify(ids));
    setSavedStories((prev) => prev.filter((s) => s.id !== id));
    window.dispatchEvent(new CustomEvent("zoid:bookmarks-changed"));
  };

  const removePost = (id: string) => {
    const ids = readJson<string[]>(POST_BOOKMARKS_KEY, []).filter((x) => x !== id);
    localStorage.setItem(POST_BOOKMARKS_KEY, JSON.stringify(ids));
    setSavedPosts((prev) => prev.filter((p) => p.id !== id));
    window.dispatchEvent(new CustomEvent("zoid:bookmarks-changed"));
  };

  const go = (path: string) => {
    setOpen(false);
    setLocation(path);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Saved items"
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-[var(--z-border)] bg-[var(--z-surface)] text-[var(--z-ink)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--z-border)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Bookmark size={18} className="text-[#b30d0d]" />
            <h2
              className="text-xl tracking-wide uppercase"
              style={{ fontFamily: "Anton, Impact, sans-serif" }}
            >
              Saved Collection
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close saved drawer"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--z-border)] bg-[var(--z-surface-alt)] text-[var(--z-ink)] transition-colors hover:border-[#b30d0d] hover:text-[#b30d0d]"
          >
            <X size={15} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          {/* Saved Stories */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.18em] text-[#b30d0d] uppercase">
                <BookOpen size={13} /> Saved Stories ({savedStories.length})
              </span>
              {savedStories.length > 0 && (
                <button
                  type="button"
                  onClick={() => go("/archives")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#b30d0d] hover:underline"
                >
                  <span>Open Archives</span>
                  <ArrowRight size={12} />
                </button>
              )}
            </div>

            {savedStories.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[var(--z-border)] p-4 text-center text-xs text-[var(--z-muted)]">
                No saved athlete stories yet. Bookmark any story in Archives.
              </p>
            ) : (
              <div className="space-y-2.5">
                {savedStories.map((story) => (
                  <div
                    key={story.id}
                    className="flex items-center gap-3 rounded-xl border border-[var(--z-border)] bg-[var(--z-surface-alt)]/50 p-2.5"
                  >
                    <img
                      src={story.image || "/athletes/berlin-usain-bolt-of-jamaica-celebrates-winning-the-gold-medal-in-the-mens-100-metres-final.png"}
                      alt={story.title}
                      className="h-14 w-14 shrink-0 rounded-lg object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => go("/archives")}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="truncate text-xs font-bold text-[var(--z-ink)]">
                        {story.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[var(--z-muted)]">
                        By {story.author} • {story.category}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeStory(story.id)}
                      aria-label="Remove saved story"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--z-muted)] hover:bg-[#b30d0d]/10 hover:text-[#b30d0d]"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Saved Community Posts */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.18em] text-[#b30d0d] uppercase">
                <MessageSquare size={13} /> Saved Posts ({savedPosts.length})
              </span>
              {savedPosts.length > 0 && (
                <button
                  type="button"
                  onClick={() => go("/")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#b30d0d] hover:underline"
                >
                  <span>Open Feed</span>
                  <ArrowRight size={12} />
                </button>
              )}
            </div>

            {savedPosts.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[var(--z-border)] p-4 text-center text-xs text-[var(--z-muted)]">
                No saved community posts yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {savedPosts.map((post) => (
                  <div
                    key={post.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[var(--z-border)] bg-[var(--z-surface-alt)]/50 p-3"
                  >
                    <button
                      type="button"
                      onClick={() => go("/")}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="text-xs font-bold text-[var(--z-ink)]">
                        {post.author}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-[var(--z-muted)]">
                        {post.content}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => removePost(post.id)}
                      aria-label="Remove saved post"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--z-muted)] hover:bg-[#b30d0d]/10 hover:text-[#b30d0d]"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
