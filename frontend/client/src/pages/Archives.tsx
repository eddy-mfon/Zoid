import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUp,
  Bookmark,
  Check,
  ChevronDown,
  Heart,
  MessageCircle,
  Plus,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import AppSidebar from "@/components/AppSidebar";
import SpotlightModal from "@/components/archives/SpotlightModal";
import StoryReaderModal from "@/components/archives/StoryReaderModal";
import {
  ARCHIVE_CATEGORIES,
  ARCHIVE_CATEGORY_META,
  COVER_PRESETS,
  INITIAL_STORIES,
  estimateReadTime,
  type ArchiveStory,
  type Comment,
} from "@/lib/archiveStories";

const STORAGE_KEYS = {
  stories: "zoid_archive_stories_v4",
  legacyStoriesV2: "zoid_archive_stories_v2",
  legacyStoriesV1: "zoid_archive_stories_v1",
  likes: "zoid_archive_likes_v1",
  bookmarks: "zoid_archive_bookmarks_v1",
  read: "zoid_archive_read_v1",
};

type SortMode = "newest" | "liked" | "discussed" | "chronological";

const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: "newest", label: "Newest First" },
  { value: "liked", label: "Most Liked" },
  { value: "discussed", label: "Most Discussed" },
  { value: "chronological", label: "Oldest First" },
];

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function loadArchiveStories(): ArchiveStory[] {
  const existing = readStored<ArchiveStory[] | null>(STORAGE_KEYS.stories, null);
  if (existing && Array.isArray(existing) && existing.length > 0) {
    return existing;
  }
  const legacyV2 = readStored<ArchiveStory[]>(STORAGE_KEYS.legacyStoriesV2, []);
  const legacyV1 = readStored<ArchiveStory[]>(STORAGE_KEYS.legacyStoriesV1, []);
  const validCategories = new Set<string>(["ZOID SPORTS", "ZOID TRACK", "ZOID COURT"]);
  const migratedUserStories = [...legacyV2, ...legacyV1]
    .filter((s) => s.isUserSubmitted)
    .map((s) => ({
      ...s,
      category: validCategories.has(s.category) ? s.category : "ZOID SPORTS",
    }));
  return [...migratedUserStories, ...INITIAL_STORIES];
}

interface CustomDropdownProps<T extends string> {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  ariaLabel: string;
}

function CustomDropdown<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
}: CustomDropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const currentLabel = options.find((o) => o.value === value)?.label ?? value;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex h-8 items-center justify-between gap-2 rounded-xl border px-2.5 text-[11px] font-semibold transition-colors duration-150 ${
          open
            ? "border-[var(--z-red)] bg-[var(--z-surface)] text-[var(--z-ink)] shadow-sm"
            : "border-[var(--z-border)] bg-[var(--z-surface)] text-[var(--z-ink)] hover:border-[var(--z-red-border)]"
        }`}
      >
        <span>{currentLabel}</span>
        <ChevronDown
          size={14}
          className={`text-[var(--z-muted)] transition-transform duration-200 ${
            open ? "rotate-180 text-[#b30d0d]" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute right-0 z-30 mt-1.5 min-w-[170px] overflow-hidden rounded-xl border border-[var(--z-border)] bg-[var(--z-surface)] p-1.5 shadow-xl">
          {options.map((opt) => {
            const selected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                  selected
                    ? "bg-[#b30d0d] text-white"
                    : "text-[var(--z-ink)] hover:bg-[var(--z-surface-alt)]"
                }`}
              >
                <span>{opt.label}</span>
                {selected && <Check size={13} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function Archives() {
  const [stories, setStories] = useState<ArchiveStory[]>(loadArchiveStories);
  const [likedIds, setLikedIds] = useState<string[]>(() =>
    readStored(STORAGE_KEYS.likes, [])
  );
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() =>
    readStored(STORAGE_KEYS.bookmarks, [])
  );
  const [readIds, setReadIds] = useState<string[]>(() =>
    readStored(STORAGE_KEYS.read, [])
  );

  const [activeCategory, setActiveCategory] = useState<string>("ALL");
  const [filterPulseKey, setFilterPulseKey] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("newest");
  const [savedOnly, setSavedOnly] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const [spotlightStory, setSpotlightStory] = useState<ArchiveStory | null>(null);
  const [readingStory, setReadingStory] = useState<ArchiveStory | null>(null);
  const [submitOpen, setSubmitOpen] = useState(false);

  // Story-first submission form state
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState<string>("ZOID SPORTS");
  const [coverImage, setCoverImage] = useState(COVER_PRESETS[2].url);
  const [content, setContent] = useState("");

  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 450);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.stories, JSON.stringify(stories));
    } catch {
      /* ignore */
    }
  }, [stories]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.likes, JSON.stringify(likedIds));
    } catch {
      /* ignore */
    }
  }, [likedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(bookmarkedIds));
      window.dispatchEvent(new CustomEvent("zoid:bookmarks-changed"));
    } catch {
      /* ignore */
    }
  }, [bookmarkedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.read, JSON.stringify(readIds));
    } catch {
      /* ignore */
    }
  }, [readIds]);

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = stories.filter((s) => {
      const matchesCat =
        activeCategory === "ALL" ||
        s.category.toUpperCase().includes(activeCategory);
      const matchesSaved = !savedOnly || bookmarkedIds.includes(s.id);
      const matchesQuery =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.content.toLowerCase().includes(q) ||
        s.author.toLowerCase().includes(q) ||
        s.year.toLowerCase().includes(q) ||
        (s.kit && s.kit.toLowerCase().includes(q));
      return matchesCat && matchesSaved && matchesQuery;
    });

    return [...list].sort((a, b) => {
      if (sortMode === "liked") return b.likes - a.likes;
      if (sortMode === "discussed") return b.comments.length - a.comments.length;
      if (sortMode === "chronological") {
        return Number(a.year || 0) - Number(b.year || 0);
      }
      return Number(b.year || 0) - Number(a.year || 0);
    });
  }, [stories, activeCategory, savedOnly, bookmarkedIds, searchQuery, sortMode]);

  const openSpotlight = (story: ArchiveStory) => {
    setSpotlightStory(story);
  };

  const openFullReader = (story: ArchiveStory) => {
    setSpotlightStory(null);
    setReadingStory(story);
    setReadIds((prev) => (prev.includes(story.id) ? prev : [...prev, story.id]));
  };

  const toggleLike = (id: string) => {
    const alreadyLiked = likedIds.includes(id);
    setLikedIds((prev) =>
      alreadyLiked ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setStories((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, likes: alreadyLiked ? s.likes - 1 : s.likes + 1 } : s
      )
    );
    if (readingStory?.id === id) {
      setReadingStory((prev) =>
        prev
          ? { ...prev, likes: alreadyLiked ? prev.likes - 1 : prev.likes + 1 }
          : prev
      );
    }
  };

  const toggleBookmark = (id: string) => {
    const alreadySaved = bookmarkedIds.includes(id);
    setBookmarkedIds((prev) =>
      alreadySaved ? prev.filter((item) => item !== id) : [...prev, id]
    );
    toast.success(
      alreadySaved ? "Removed from saved stories" : "Story saved to bookmarks"
    );
  };

  const handleAddComment = (
    storyId: string,
    commentAuthor: string,
    text: string
  ): boolean => {
    if (!commentAuthor.trim() || !text.trim()) {
      toast.error("Please enter your name and comment");
      return false;
    }
    const newComment: Comment = {
      id: `c-${Date.now()}`,
      author: commentAuthor.trim(),
      text: text.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setStories((prev) =>
      prev.map((s) =>
        s.id === storyId ? { ...s, comments: [...s.comments, newComment] } : s
      )
    );
    if (readingStory?.id === storyId) {
      setReadingStory((prev) =>
        prev ? { ...prev, comments: [...prev.comments, newComment] } : prev
      );
    }
    toast.success("Comment posted");
    return true;
  };

  const handleSubmitStory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !author.trim() || !content.trim()) {
      toast.error("Please fill in title, author, and your story");
      return;
    }
    const currentYear = new Date().getFullYear().toString();
    const newStory: ArchiveStory = {
      id: Date.now().toString(),
      title: title.trim(),
      author: author.trim(),
      location: "Lagos",
      year: currentYear,
      category,
      readTime: estimateReadTime(content),
      content: content.trim(),
      image: coverImage,
      likes: 1,
      comments: [],
      isUserSubmitted: true,
    };
    setStories((prev) => [newStory, ...prev]);
    setSubmitOpen(false);
    setTitle("");
    setAuthor("");
    setContent("");
    toast.success("Your story has been published to ZOID Archives");
  };

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  const categoryDropdownOptions = ARCHIVE_CATEGORIES.map((cat) => ({
    value: cat,
    label: cat === "ALL" ? "All Stories" : cat,
  }));

  return (
    <div className="relative min-h-screen bg-[var(--z-bg)] text-[var(--z-ink)]">
      {/* Atmospheric ZOID crimson & subtle track-lane ambient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 65% 45% at 88% 0%, rgba(179,13,13,0.14), transparent 65%), radial-gradient(ellipse 40% 35% at 8% 12%, rgba(179,13,13,0.08), transparent 60%), repeating-linear-gradient(135deg, var(--z-stripe) 0px, var(--z-stripe) 1px, transparent 1px, transparent 32px)",
        }}
      />

      <Navbar />

      <main className="relative z-10 mx-auto max-w-[1440px] px-3.5 pt-[64px] pb-20 md:pt-20 md:pb-16 sm:px-6 lg:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[225px_minmax(0,1fr)] lg:gap-10">
          <AppSidebar activeItem="Archives" />

          <div className="min-w-0">
        {/* Hero Header */}
        <header className="flex flex-col justify-between gap-5 border-b border-[var(--z-border)] pb-5 lg:flex-row lg:items-end lg:pb-7">
          <div className="max-w-xl border-l-3 border-[var(--z-red)] pl-3.5 sm:pl-4">
            <p className="flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] text-[var(--z-red)] uppercase">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--z-red)]" />
              <span>The Archives</span>
            </p>
            <h1
              className="mt-1.5 text-2xl sm:text-4xl leading-[1.02] tracking-[0.02em] text-[var(--z-ink)] uppercase"
              style={{ fontFamily: "Anton, Impact, sans-serif" }}
            >
              Athlete Stories
            </h1>
            <p className="mt-2 text-[13px] sm:text-sm leading-relaxed text-[var(--z-muted)]">
              A growing collection of athlete stories, personal journeys,
              experiences, challenges and achievements.
            </p>
            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSubmitOpen(true)}
                className="group zoid-underline-hover inline-flex items-center gap-1.5 rounded-full border border-[var(--z-red)] bg-[var(--z-red)] px-3.5 py-1.5 text-[10.5px] font-bold tracking-wider text-white uppercase shadow-sm transition-colors duration-150 hover:bg-[var(--z-red-hover)] active:scale-95"
              >
                <Plus
                  size={12}
                  className="transition-transform duration-200 group-hover:rotate-90"
                />
                <span>Tell Your Story</span>
              </button>
            </div>
          </div>

          {/* Right Controls: Search + Custom Dropdowns + Saved Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-48">
              <Search
                size={13}
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--z-muted)]"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search stories..."
                className="h-8 w-full rounded-xl border border-[var(--z-border)] bg-[var(--z-surface)] pr-7 pl-8 text-[11px] text-[var(--z-ink)] placeholder:text-[var(--z-muted)] focus:border-[var(--z-red)] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear story search"
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-[var(--z-muted)] hover:text-[var(--z-red)]"
                >
                  <X size={12} />
                </button>
              )}
            </div>

            <CustomDropdown
              ariaLabel="Filter stories by category"
              value={activeCategory}
              options={categoryDropdownOptions}
              onChange={(val) => {
                setActiveCategory(val);
                setFilterPulseKey((k) => k + 1);
              }}
            />

            <CustomDropdown
              ariaLabel="Sort stories"
              value={sortMode}
              options={SORT_OPTIONS}
              onChange={(val) => {
                setSortMode(val);
                setFilterPulseKey((k) => k + 1);
              }}
            />

            <button
              type="button"
              onClick={() => {
                setSavedOnly((v) => !v);
                setFilterPulseKey((k) => k + 1);
              }}
              className={`inline-flex h-8 items-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-semibold transition-colors duration-150 active:scale-90 ${
                savedOnly
                  ? "zoid-filter-active border-[var(--z-red)] bg-[var(--z-red)] text-white shadow-sm"
                  : "border-[var(--z-border)] bg-[var(--z-surface)] text-[var(--z-ink)] hover:border-[var(--z-red-border)]"
              }`}
            >
              <Bookmark
                size={12}
                className={savedOnly ? "fill-white text-white" : "text-[var(--z-red)]"}
              />
              <span>Saved ({bookmarkedIds.length})</span>
            </button>
          </div>
        </header>

        {/* Category Quick Pills with visible click animation */}
        <div className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {ARCHIVE_CATEGORY_META.map((meta) => {
            const active = activeCategory === meta.id;
            return (
              <button
                key={`${meta.id}-${active ? filterPulseKey : "idle"}`}
                type="button"
                onClick={() => {
                  setActiveCategory(meta.id);
                  setFilterPulseKey((k) => k + 1);
                }}
                className={`shrink-0 rounded-full border px-2.5 py-1 text-[10.5px] font-bold tracking-wider uppercase transition-all duration-150 active:scale-90 ${
                  active
                    ? "zoid-filter-active border-[var(--z-red)] bg-[var(--z-red)] text-white shadow-sm"
                    : "border-[var(--z-border)] bg-[var(--z-surface)] text-[var(--z-muted)] hover:border-[var(--z-red-border)] hover:text-[var(--z-ink)]"
                }`}
              >
                {meta.label}
              </button>
            );
          })}
        </div>

        {/* Stories Grid */}
        {filteredStories.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-[var(--z-border)] bg-[var(--z-surface)] p-10 text-center shadow-sm">
            <p className="text-sm text-[var(--z-muted)]">
              No athlete stories match your current filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory("ALL");
                setSearchQuery("");
                setSavedOnly(false);
              }}
              className="mt-4 rounded-full bg-[#b30d0d] px-5 py-2 text-xs font-bold tracking-wider text-white uppercase"
            >
              Show All Stories
            </button>
          </div>
        ) : (
          <section
            aria-label="Athlete Stories Grid"
            className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filteredStories.map((story) => {
              const isLiked = likedIds.includes(story.id);
              const isSaved = bookmarkedIds.includes(story.id);
              return (
                <article
                  key={story.id}
                  onClick={() => openSpotlight(story)}
                  className="group relative h-[235px] sm:h-[275px] cursor-pointer overflow-hidden rounded-2xl border border-[var(--z-border)] bg-[#141416] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[var(--z-red)] hover:shadow-[0_14px_30px_-14px_rgba(179,13,13,0.38)]"
                >
                  <img
                    src={story.image || "/athletes/berlin-usain-bolt-of-jamaica-celebrates-winning-the-gold-medal-in-the-mens-100-metres-final.png"}
                    alt={story.title}
                    loading="lazy"
                    className="h-full w-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#090909] via-[#090909]/50 to-black/25"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute right-0 bottom-0 left-0 h-[3px] origin-left scale-x-0 bg-[#b30d0d] transition-transform duration-300 group-hover:scale-x-100"
                  />

                  <div className="absolute top-3.5 right-3.5 left-3.5 flex items-center justify-between">
                    <span className="rounded-full border border-[var(--z-red-border)] bg-[#b30d0d]/85 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase backdrop-blur-sm">
                      {story.category}
                    </span>

                    <div
                      className="flex items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => toggleLike(story.id)}
                        aria-label="Like story"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-black/60 text-white backdrop-blur-sm transition-colors hover:border-[#b30d0d]"
                      >
                        <Heart
                          size={13}
                          className={isLiked ? "fill-[#b30d0d] text-[#ff4d4d]" : ""}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(story.id)}
                        aria-label="Bookmark story"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-black/60 text-white backdrop-blur-sm transition-colors hover:border-[#b30d0d]"
                      >
                        <Bookmark
                          size={13}
                          className={isSaved ? "fill-[#b30d0d] text-[#ff4d4d]" : ""}
                        />
                      </button>
                    </div>
                  </div>

                  <div className="absolute right-5 bottom-4 left-5">
                    <h2
                      className="text-2xl leading-tight tracking-wide text-white uppercase"
                      style={{ fontFamily: "Anton, Impact, sans-serif" }}
                    >
                      {story.title}
                    </h2>
                    <div className="mt-1.5 flex items-center justify-between text-xs text-[#c8c6c1]">
                      <span>
                        By {story.author} • {story.year}
                      </span>
                      <span className="inline-flex items-center gap-2.5 text-[11px]">
                        <span className="inline-flex items-center gap-1">
                          <Heart size={11} /> {story.likes}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MessageCircle size={11} /> {story.comments.length}
                        </span>
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}
          </div>
        </div>
      </main>

      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          className="fixed right-4 bottom-20 md:bottom-6 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--z-red-border)] bg-[var(--z-surface)] text-[var(--z-ink)] shadow-lg transition-colors hover:border-[var(--z-red)] hover:bg-[var(--z-red)] hover:text-white active:scale-95"
        >
          <ArrowUp size={16} />
        </button>
      )}

      {spotlightStory && (
        <SpotlightModal
          story={spotlightStory}
          stories={filteredStories}
          onClose={() => setSpotlightStory(null)}
          onSelectStory={(s) => setSpotlightStory(s)}
          onReadFull={openFullReader}
        />
      )}

      {readingStory && (
        <StoryReaderModal
          story={readingStory}
          stories={filteredStories}
          isLiked={likedIds.includes(readingStory.id)}
          isBookmarked={bookmarkedIds.includes(readingStory.id)}
          onClose={() => setReadingStory(null)}
          onSelectStory={(s) => setReadingStory(s)}
          onToggleLike={toggleLike}
          onToggleBookmark={toggleBookmark}
          onAddComment={handleAddComment}
        />
      )}

      {/* Story-First Tell Your Story Modal (No Location, Auto Year, No Pull Quote) */}
      {submitOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-md"
          onClick={() => setSubmitOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Tell Your Story"
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--z-border)] bg-[var(--z-surface)] p-5 sm:p-7 text-[var(--z-ink)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--z-border)] pb-4">
              <div>
                <p className="text-[10px] font-bold tracking-[0.2em] text-[#b30d0d] uppercase">
                  ZOID Archives • {new Date().getFullYear()}
                </p>
                <h2
                  className="text-2xl sm:text-3xl tracking-wide text-[var(--z-ink)] uppercase"
                  style={{ fontFamily: "Anton, Impact, sans-serif" }}
                >
                  Tell Your Story
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSubmitOpen(false)}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--z-border)] bg-[var(--z-surface-alt)] text-[var(--z-ink)] transition-colors hover:border-[#b30d0d] hover:text-[#b30d0d]"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmitStory} className="mt-5 space-y-5">
              {/* Prominent Story Title */}
              <div>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Give your story a bold headline..."
                  className="w-full border-b border-[var(--z-border)] bg-transparent pb-2.5 text-xl sm:text-2xl font-bold text-[var(--z-ink)] placeholder:text-[var(--z-muted)]/60 focus:border-[#b30d0d] focus:outline-none"
                />
              </div>

              {/* Compact Author & Category Pills */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-center">
                <input
                  type="text"
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Author name *"
                  className="h-10 w-full rounded-xl border border-[var(--z-border)] bg-[var(--z-surface-alt)] px-3.5 text-sm text-[var(--z-ink)] placeholder:text-[var(--z-muted)] focus:border-[#b30d0d] focus:outline-none"
                />
                <div className="flex flex-wrap gap-1.5">
                  {["ZOID SPORTS", "ZOID TRACK", "ZOID COURT"].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`rounded-full px-3 py-1.5 text-[10px] font-bold tracking-wider uppercase transition-all ${
                        category === cat
                          ? "bg-[#b30d0d] text-white shadow-sm"
                          : "border border-[var(--z-border)] bg-[var(--z-surface-alt)] text-[var(--z-muted)] hover:text-[var(--z-ink)]"
                      }`}
                    >
                      {cat.replace("ZOID ", "")}
                    </button>
                  ))}
                </div>
              </div>

              {/* Primary Focus: Spacious Story Editor */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs text-[var(--z-muted)]">
                  <label className="font-semibold text-[var(--z-ink)]">
                    Your Story *
                  </label>
                  <span>
                    {wordCount} words • {estimateReadTime(content || "a")}
                  </span>
                </div>
                <textarea
                  required
                  rows={8}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your athletic journey, race-day memory, training breakthrough, or kit story..."
                  className="min-h-[200px] w-full rounded-xl border border-[var(--z-border)] bg-[var(--z-surface-alt)]/60 p-4 text-sm leading-relaxed text-[var(--z-ink)] placeholder:text-[var(--z-muted)] focus:border-[#b30d0d] focus:bg-[var(--z-surface)] focus:outline-none"
                />
              </div>

              {/* Compact Cover Picker */}
              <div>
                <p className="mb-2 text-xs font-medium text-[var(--z-muted)]">
                  Select a Cover Image
                </p>
                <div className="grid grid-cols-4 gap-2.5">
                  {COVER_PRESETS.slice(0, 4).map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setCoverImage(preset.url)}
                      className={`overflow-hidden rounded-xl border transition-all ${
                        coverImage === preset.url
                          ? "border-[#b30d0d] ring-2 ring-[#b30d0d]/40"
                          : "border-[var(--z-border)] opacity-75 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={preset.url}
                        alt={preset.label}
                        className="h-14 w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--z-red)] py-2.5 text-xs font-bold tracking-wider text-white uppercase shadow-md transition-colors hover:bg-[var(--z-red-hover)] active:scale-[0.98]"
              >
                <Plus size={14} />
                <span>Publish Story</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
