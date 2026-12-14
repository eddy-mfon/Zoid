import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { ArrowRight, BookOpen, Calendar, MessageSquare, Search, X } from "lucide-react";
import { INITIAL_STORIES } from "@/lib/archiveStories";
import { COMMUNITY_EVENTS, INITIAL_POSTS } from "@/lib/communityData";

export default function GlobalSearchModal() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [, setLocation] = useLocation();

  useEffect(() => {
    const onOpen = () => setOpen(true);
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("zoid:open-search", onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("zoid:open-search", onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const stories = INITIAL_STORIES.filter(
      (s) =>
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.author.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    ).slice(0, 4);

    const posts = INITIAL_POSTS.filter(
      (p) =>
        !q ||
        p.content.toLowerCase().includes(q) ||
        p.author.toLowerCase().includes(q)
    ).slice(0, 4);

    const events = COMMUNITY_EVENTS.filter(
      (ev) =>
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.location.toLowerCase().includes(q)
    ).slice(0, 3);

    return { stories, posts, events };
  }, [query]);

  if (!open) return null;

  const navigateTo = (path: string) => {
    setOpen(false);
    setQuery("");
    setLocation(path);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-20 backdrop-blur-sm"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Global search"
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--z-border)] bg-[var(--z-surface)] text-[var(--z-ink)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--z-border)] px-4 py-3">
          <Search size={17} className="text-[#b30d0d]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search athlete stories, community posts, or events..."
            className="flex-1 bg-transparent text-sm text-[var(--z-ink)] placeholder:text-[var(--z-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close search"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--z-surface-alt)] text-[var(--z-muted)] hover:text-[var(--z-ink)]"
          >
            <X size={14} />
          </button>
        </div>

        <div className="max-h-[65vh] space-y-4 overflow-y-auto p-4">
          {results.stories.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold tracking-[0.18em] text-[#b30d0d] uppercase">
                <BookOpen size={12} /> Archive Stories
              </p>
              <div className="space-y-1.5">
                {results.stories.map((story) => (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => navigateTo("/archives")}
                    className="flex w-full items-center justify-between rounded-xl border border-[var(--z-border)] bg-[var(--z-surface-alt)]/50 px-3 py-2.5 text-left transition-colors hover:border-[#b30d0d]/50"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[var(--z-ink)]">
                        {story.title}
                      </p>
                      <p className="text-[11px] text-[var(--z-muted)]">
                        By {story.author} • {story.category}
                      </p>
                    </div>
                    <ArrowRight size={14} className="text-[var(--z-muted)]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.posts.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold tracking-[0.18em] text-[#b30d0d] uppercase">
                <MessageSquare size={12} /> Community Feed
              </p>
              <div className="space-y-1.5">
                {results.posts.map((post) => (
                  <button
                    key={post.id}
                    type="button"
                    onClick={() => navigateTo("/")}
                    className="flex w-full items-center justify-between rounded-xl border border-[var(--z-border)] bg-[var(--z-surface-alt)]/50 px-3 py-2.5 text-left transition-colors hover:border-[#b30d0d]/50"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="text-xs font-semibold text-[var(--z-ink)]">
                        {post.author}
                      </p>
                      <p className="truncate text-[11px] text-[var(--z-muted)]">
                        {post.content}
                      </p>
                    </div>
                    <ArrowRight size={14} className="shrink-0 text-[var(--z-muted)]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.events.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold tracking-[0.18em] text-[#b30d0d] uppercase">
                <Calendar size={12} /> Upcoming Events
              </p>
              <div className="space-y-1.5">
                {results.events.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => navigateTo("/events")}
                    className="flex w-full items-center justify-between rounded-xl border border-[var(--z-border)] bg-[var(--z-surface-alt)]/50 px-3 py-2.5 text-left transition-colors hover:border-[#b30d0d]/50"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[var(--z-ink)]">
                        {ev.title}
                      </p>
                      <p className="text-[11px] text-[var(--z-muted)]">
                        {ev.date} • {ev.location}
                      </p>
                    </div>
                    <ArrowRight size={14} className="text-[var(--z-muted)]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.stories.length === 0 &&
            results.posts.length === 0 &&
            results.events.length === 0 && (
              <p className="py-6 text-center text-xs text-[var(--z-muted)]">
                No matches found for "{query}".
              </p>
            )}
        </div>
      </div>
    </div>
  );
}
