import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import {
  ArrowDownRight,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit2,
  Heart,
  Layers,
  LayoutGrid,
  List,
  MessageCircle,
  Plus,
  RotateCcw,
  Search,
  Send,
  Shirt,
  Target,
  Timer,
  Trash2,
  Trophy,
  UserCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import StoryReaderModal from "@/components/archives/StoryReaderModal";
import {
  ARCHIVE_CATEGORIES,
  ARCHIVE_CATEGORY_META,
  COVER_PRESETS,
  INITIAL_STORIES,
  estimateReadTime,
  type ArchiveCategory,
  type ArchiveStory,
  type Comment,
} from "@/lib/archiveStories";

const MARK = "/zoid-logo.svg";

const STORAGE_KEYS = {
  stories: "zoid_archive_stories_v3",
  legacyStoriesV2: "zoid_archive_stories_v2",
  legacyStoriesV1: "zoid_archive_stories_v1",
  likes: "zoid_archive_likes_v1",
  bookmarks: "zoid_archive_bookmarks_v1",
  read: "zoid_archive_read_v1",
};

const DIVISION_ICONS: Record<ArchiveCategory, typeof Layers> = {
  ALL: Layers,
  "ZOID SPORTS": Trophy,
  "ZOID TRACK": Timer,
  "ZOID COURT": Target,
};

type SortMode = "newest" | "liked" | "discussed" | "chronological";
type ViewMode = "grid" | "timeline";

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
  // Preserve any user-submitted stories from v1/v2 while migrating to new divisions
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

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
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
  const [searchQuery, setSearchQuery] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("newest");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [savedOnly, setSavedOnly] = useState(false);
  const [spotlightIndex, setSpotlightIndex] = useState(0);

  const [submitOpen, setSubmitOpen] = useState(false);
  const [readingStory, setReadingStory] = useState<ArchiveStory | null>(null);
  const [editingStory, setEditingStory] = useState<ArchiveStory | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  // Form state for new story
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [location, setLocation] = useState("");
  const [year, setYear] = useState("2026");
  const [category, setCategory] = useState<string>("ZOID SPORTS");
  const [kit, setKit] = useState("");
  const [pullQuote, setPullQuote] = useState("");
  const [coverImage, setCoverImage] = useState(COVER_PRESETS[2].url);
  const [content, setContent] = useState("");

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.stories, JSON.stringify(stories));
    } catch {
      /* ignore storage quota errors */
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

  const featuredStories = useMemo(() => {
    const featured = stories.filter((s) => s.featured);
    return featured.length > 0 ? featured : stories.slice(0, 3);
  }, [stories]);

  const currentSpotlight =
    featuredStories[spotlightIndex % Math.max(1, featuredStories.length)] ?? null;

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: stories.length };
    for (const cat of ARCHIVE_CATEGORIES) {
      if (cat === "ALL") continue;
      counts[cat] = stories.filter((s) =>
        s.category.toUpperCase().includes(cat)
      ).length;
    }
    return counts;
  }, [stories]);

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
        s.location.toLowerCase().includes(q) ||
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

  const openReader = (story: ArchiveStory) => {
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
    toast.success(alreadySaved ? "Removed from saved stories" : "Story saved to bookmarks");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !author.trim() || !content.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }
    const newStory: ArchiveStory = {
      id: Date.now().toString(),
      title: title.trim(),
      author: author.trim(),
      location: location.trim() || "Lagos, Nigeria",
      year: year.trim() || "2026",
      category,
      kit: kit.trim() || undefined,
      pullQuote: pullQuote.trim() || undefined,
      readTime: estimateReadTime(content),
      content: content.trim(),
      image: coverImage || undefined,
      likes: 1,
      comments: [],
      isUserSubmitted: true,
    };
    setStories((prev) => [newStory, ...prev]);
    toast.success("Your story has been submitted to the ZOID Archives!", {
      description: "You can edit or manage your story anytime from this page.",
    });
    setSubmitOpen(false);
    setTitle("");
    setAuthor("");
    setLocation("");
    setKit("");
    setPullQuote("");
    setContent("");
  };

  const handleEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStory) return;
    if (!editingStory.isUserSubmitted) {
      toast.error("Only user-submitted posts can be edited.");
      return;
    }
    const updated: ArchiveStory = {
      ...editingStory,
      readTime: estimateReadTime(editingStory.content),
    };
    setStories((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    if (readingStory?.id === updated.id) {
      setReadingStory(updated);
    }
    toast.success("Story updated successfully");
    setEditingStory(null);
  };

  const handleDelete = (id: string) => {
    const story = stories.find((s) => s.id === id);
    if (!story?.isUserSubmitted) {
      toast.error("Only user-submitted posts can be deleted.");
      return;
    }
    if (!confirm("Are you sure you want to delete your story from the archives?")) {
      return;
    }
    setStories((prev) => prev.filter((s) => s.id !== id));
    if (readingStory?.id === id) setReadingStory(null);
    toast.success("Your story has been deleted.");
  };

  const handleAddComment = (storyId: string, cAuthor: string, cText: string) => {
    if (!cAuthor.trim() || !cText.trim()) {
      toast.error("Please enter your name and response");
      return false;
    }
    const newComment: Comment = {
      id: Date.now().toString(),
      author: cAuthor.trim(),
      text: cText.trim(),
      createdAt: new Date().toISOString().split("T")[0],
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
    toast.success("Response posted!");
    return true;
  };

  const resetFilters = () => {
    setActiveCategory("ALL");
    setSearchQuery("");
    setSavedOnly(false);
    setSortMode("newest");
  };

  const hasActiveFilters =
    activeCategory !== "ALL" || searchQuery.trim() !== "" || savedOnly;

  return (
    <main className="zoid-shell collection-page" style={{ background: "#ffffff", color: "#111111" }}>
      <Navbar
        mobileMenu={mobileMenu}
        setMobileMenu={setMobileMenu}
        onOpenSubmit={() => setSubmitOpen(true)}
      />

      {/* Substack-Inspired Hero Banner (ZOID Red + White Story Card Deck) */}
      <section
        aria-label="ZOID Archives Hero"
        style={{
          padding: "88px clamp(16px, 5vw, 72px) 22px",
          background: "#ffffff",
        }}
      >
        <div className="archive-hero-banner">
          {/* Left Hero Copy */}
          <div style={{ display: "flex", flexDirection: "column", gap: 18, position: "relative", zIndex: 2 }}>
            {/* Contributor Avatar Stack */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center" }}>
                {stories.slice(0, 5).map((s, idx) => (
                  <div
                    key={s.id}
                    title={s.author}
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: "50%",
                      background: idx % 2 === 0 ? "#111111" : "#ffffff",
                      color: idx % 2 === 0 ? "#ffffff" : "#b30d0d",
                      border: "2px solid #b30d0d",
                      display: "grid",
                      placeItems: "center",
                      fontSize: 10,
                      fontWeight: 800,
                      marginLeft: idx === 0 ? 0 : -8,
                    }}
                  >
                    {getInitials(s.author)}
                  </div>
                ))}
              </div>
              <span style={{ fontSize: 12, color: "rgba(255,255,255,0.92)", fontWeight: 500 }}>
                Where ZOID storytellers publish across sports, track &amp; court
              </span>
            </div>

            <h1
              style={{
                fontFamily: "Anton, Impact, sans-serif",
                fontWeight: 400,
                fontSize: "clamp(36px, 5vw, 64px)",
                lineHeight: 0.94,
                letterSpacing: "-0.015em",
                textTransform: "uppercase",
                margin: 0,
                color: "#ffffff",
              }}
            >
              Stories from the pitch,{" "}
              <span style={{ color: "#ffffff", opacity: 0.92 }}>track &amp; court</span>
            </h1>

            <p
              style={{
                margin: 0,
                fontSize: 14,
                lineHeight: 1.6,
                color: "rgba(255,255,255,0.88)",
                maxWidth: 480,
              }}
            >
              Every kit, sprint, and rally carries a memory. Read community stories
              or publish your own to the ZOID Archives.
            </p>

            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginTop: 4 }}>
              <button
                type="button"
                onClick={() => setSubmitOpen(true)}
                style={{
                  background: "#ffffff",
                  color: "#111111",
                  border: "none",
                  borderRadius: 10,
                  padding: "12px 20px",
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: "0.04em",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  cursor: "pointer",
                  boxShadow: "0 8px 20px rgba(0,0,0,0.18)",
                }}
              >
                Tell Your Story <Plus size={15} />
              </button>
              {currentSpotlight && (
                <button
                  type="button"
                  onClick={() => openReader(currentSpotlight)}
                  style={{
                    background: "rgba(0,0,0,0.22)",
                    color: "#ffffff",
                    border: "1px solid rgba(255,255,255,0.34)",
                    borderRadius: 10,
                    padding: "11px 16px",
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    cursor: "pointer",
                  }}
                >
                  Read Stories
                </button>
              )}
            </div>
          </div>

          {/* Right Hero Stacked Preview Card Deck */}
          {currentSpotlight && (
            <div
              style={{
                position: "relative",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                minHeight: 270,
              }}
            >
              {/* Back-left deck card */}
              <div
                aria-hidden="true"
                className="archive-deck-back"
                style={{
                  position: "absolute",
                  width: "min(270px, 82%)",
                  height: 230,
                  background: "rgba(255, 255, 255, 0.16)",
                  border: "1px solid rgba(255,255,255,0.22)",
                  borderRadius: 14,
                  transform: "translate(-30px, 10px) rotate(-4deg)",
                }}
              />
              {/* Back-right deck card */}
              <div
                aria-hidden="true"
                className="archive-deck-back"
                style={{
                  position: "absolute",
                  width: "min(270px, 82%)",
                  height: 230,
                  background: "rgba(255, 255, 255, 0.22)",
                  border: "1px solid rgba(255,255,255,0.25)",
                  borderRadius: 14,
                  transform: "translate(30px, 12px) rotate(4deg)",
                }}
              />

              {/* Front Featured White Story Card */}
              <div
                onClick={() => openReader(currentSpotlight)}
                style={{
                  position: "relative",
                  zIndex: 2,
                  width: "min(305px, 100%)",
                  background: "#ffffff",
                  color: "#111111",
                  borderRadius: 14,
                  padding: 16,
                  boxShadow: "0 20px 44px rgba(0, 0, 0, 0.28)",
                  cursor: "pointer",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                    marginBottom: 10,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: "50%",
                        background: "#b30d0d",
                        color: "#ffffff",
                        display: "grid",
                        placeItems: "center",
                        fontSize: 9,
                        fontWeight: 800,
                      }}
                    >
                      {getInitials(currentSpotlight.author)}
                    </span>
                    <div>
                      <div style={{ fontSize: 10, fontWeight: 700, lineHeight: 1.1, color: "#b30d0d" }}>
                        {currentSpotlight.category}
                      </div>
                      <div style={{ fontSize: 10, color: "#666" }}>
                        {currentSpotlight.author} · {currentSpotlight.year}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 4 }} onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() =>
                        setSpotlightIndex((i) =>
                          i === 0 ? featuredStories.length - 1 : i - 1
                        )
                      }
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 6,
                        border: "1px solid #e0dcd5",
                        display: "grid",
                        placeItems: "center",
                        color: "#333",
                      }}
                      aria-label="Previous featured story"
                    >
                      <ChevronLeft size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSpotlightIndex((i) => (i + 1) % featuredStories.length)
                      }
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 6,
                        border: "1px solid #e0dcd5",
                        display: "grid",
                        placeItems: "center",
                        color: "#333",
                      }}
                      aria-label="Next featured story"
                    >
                      <ChevronRight size={13} />
                    </button>
                  </div>
                </div>

                {currentSpotlight.image && (
                  <div
                    style={{
                      height: 120,
                      borderRadius: 8,
                      overflow: "hidden",
                      marginBottom: 10,
                      background: "#f3f1ed",
                    }}
                  >
                    <img
                      src={currentSpotlight.image}
                      alt={currentSpotlight.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    />
                  </div>
                )}

                <h2
                  style={{
                    fontFamily: "Anton, Impact, sans-serif",
                    fontWeight: 400,
                    fontSize: 20,
                    lineHeight: 1.05,
                    textTransform: "uppercase",
                    margin: "0 0 6px",
                    color: "#111111",
                  }}
                >
                  {currentSpotlight.title}
                </h2>
                <p
                  style={{
                    margin: "0 0 12px",
                    fontSize: 11.5,
                    lineHeight: 1.45,
                    color: "#4a4742",
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {currentSpotlight.pullQuote || currentSpotlight.content}
                </p>

                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    background: "#b30d0d",
                    color: "#ffffff",
                    padding: "6px 12px",
                    borderRadius: 999,
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: "0.06em",
                  }}
                >
                  Read Story <ChevronRight size={12} />
                </span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Sticky Substack-Style Category Pill Bar + Controls (Red & White) */}
      <div className="archive-pill-bar">
        {/* Horizontal Category Pills */}
        <div className="archive-pills-scroll">
          {ARCHIVE_CATEGORY_META.map((cat) => {
            const isActive = activeCategory === cat.id;
            const count = categoryCounts[cat.id] ?? 0;
            const displayLabel = cat.id === "ALL" ? "All" : cat.label;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                title={cat.description}
                style={{
                  background: isActive ? "#b30d0d" : "#ffffff",
                  color: isActive ? "#ffffff" : "#222222",
                  border: isActive ? "1px solid #b30d0d" : "1px solid #dcd8d0",
                  padding: "8px 15px",
                  borderRadius: 999,
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.04em",
                  whiteSpace: "nowrap",
                  transition: "all 0.18s ease",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <span>{displayLabel}</span>
                <span
                  style={{
                    fontSize: 10,
                    opacity: isActive ? 0.9 : 0.55,
                    fontWeight: 600,
                  }}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right Controls: Search, Saved Toggle, Sort, View Mode */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              background: "#f7f6f3",
              border: "1px solid #dcd8d0",
              borderRadius: 999,
              padding: "6px 12px",
              gap: 6,
            }}
          >
            <Search size={13} style={{ color: "#777" }} />
            <input
              type="text"
              placeholder="Search stories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                background: "transparent",
                border: "none",
                outline: "none",
                color: "#111111",
                fontSize: 11,
                width: 130,
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                style={{ background: "transparent", border: "none", color: "#777", padding: 0 }}
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSavedOnly((v) => !v)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "7px 12px",
              borderRadius: 999,
              border: `1px solid ${savedOnly ? "#b30d0d" : "#dcd8d0"}`,
              background: savedOnly ? "rgba(179, 13, 13, 0.08)" : "#ffffff",
              color: savedOnly ? "#b30d0d" : "#333333",
              fontSize: 10,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            <Bookmark size={12} fill={savedOnly ? "#b30d0d" : "none"} />
            Saved ({bookmarkedIds.length})
          </button>

          <select
            aria-label="Sort stories"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            style={{
              background: "#ffffff",
              border: "1px solid #dcd8d0",
              borderRadius: 999,
              color: "#222222",
              padding: "7px 12px",
              fontSize: 10,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              fontWeight: 600,
            }}
          >
            <option value="newest">Latest Year</option>
            <option value="liked">Most Liked</option>
            <option value="discussed">Most Discussed</option>
            <option value="chronological">Oldest First</option>
          </select>

          <div
            style={{
              display: "inline-flex",
              border: "1px solid #dcd8d0",
              borderRadius: 999,
              overflow: "hidden",
              background: "#ffffff",
            }}
            aria-label="View mode"
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              style={{
                padding: "7px 10px",
                background: viewMode === "grid" ? "#b30d0d" : "transparent",
                color: viewMode === "grid" ? "#ffffff" : "#666666",
                display: "grid",
                placeItems: "center",
              }}
              title="Masonry Feed View"
              aria-label="Masonry feed view"
            >
              <LayoutGrid size={13} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("timeline")}
              style={{
                padding: "7px 10px",
                background: viewMode === "timeline" ? "#b30d0d" : "transparent",
                color: viewMode === "timeline" ? "#ffffff" : "#666666",
                display: "grid",
                placeItems: "center",
              }}
              title="Timeline Story View"
              aria-label="Timeline view"
            >
              <List size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* Results Count Bar */}
      <div
        style={{
          padding: "16px clamp(16px, 5vw, 72px) 0",
          background: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 10,
          letterSpacing: "0.14em",
          color: "#6b6660",
          textTransform: "uppercase",
        }}
      >
        <span>
          Showing {filteredStories.length} of {stories.length} archive{" "}
          {filteredStories.length === 1 ? "story" : "stories"}
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              color: "#b30d0d",
              fontSize: 10,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              fontWeight: 700,
            }}
          >
            <RotateCcw size={12} /> Reset Filters
          </button>
        )}
      </div>

      {/* Stories Masonry Feed or Timeline View */}
      <section style={{ padding: "20px clamp(16px, 5vw, 72px) 96px", background: "#ffffff" }}>
        {filteredStories.length === 0 ? (
          <div
            style={{
              padding: "72px 24px",
              textAlign: "center",
              border: "1px dashed #d6d2ca",
              borderRadius: 16,
              background: "#faf9f7",
            }}
          >
            <p className="eyebrow" style={{ color: "#b30d0d" }}>
              NO MATCHING STORIES
            </p>
            <h2
              style={{
                fontFamily: "Anton, Impact, sans-serif",
                fontWeight: 400,
                fontSize: "clamp(34px, 5vw, 56px)",
                margin: "0 0 12px",
                textTransform: "uppercase",
                color: "#111111",
              }}
            >
              NOTHING IN THIS ARCHIVE
            </h2>
            <p style={{ color: "#66615b", fontSize: 13, marginBottom: 24 }}>
              Try clearing your search or switching categories — or be the first to
              share this memory.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <button
                className="ghost-button"
                onClick={resetFilters}
                style={{ color: "#111111", borderColor: "#ccc6bc" }}
              >
                Reset Filters
              </button>
              <button className="pink-button" onClick={() => setSubmitOpen(true)}>
                Tell Your Story <Plus size={15} />
              </button>
            </div>
          </div>
        ) : viewMode === "grid" ? (
          <div className="archive-masonry">
            {filteredStories.map((item, idx) => {
              const isLiked = likedIds.includes(item.id);
              const isSaved = bookmarkedIds.includes(item.id);
              const isRead = readIds.includes(item.id);
              const imageHeight = idx % 3 === 1 ? 210 : idx % 3 === 2 ? 160 : 185;
              const hasImage = Boolean(item.image);
              return (
                <article key={item.id} className="archive-masonry-card">
                  {/* Author Header Row */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 9, minWidth: 0 }}>
                      <div
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: "50%",
                          background: hasImage ? "#111111" : "#b30d0d",
                          color: "#ffffff",
                          display: "grid",
                          placeItems: "center",
                          fontSize: 10,
                          fontWeight: 800,
                          flexShrink: 0,
                        }}
                      >
                        {getInitials(item.author)}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: 12.5,
                            fontWeight: 700,
                            color: "#111111",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {item.author}
                        </div>
                        <div
                          style={{
                            fontSize: 10.5,
                            color: "#736e67",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {item.location} · {item.year}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                      <span
                        style={{
                          fontSize: 8.5,
                          letterSpacing: "0.08em",
                          textTransform: "uppercase",
                          fontWeight: 700,
                          color: "#b30d0d",
                          background: "rgba(179, 13, 13, 0.08)",
                          border: "1px solid rgba(179, 13, 13, 0.22)",
                          padding: "3px 7px",
                          borderRadius: 999,
                        }}
                      >
                        {item.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(item.id)}
                        style={{
                          color: isSaved ? "#b30d0d" : "#888",
                          display: "grid",
                          placeItems: "center",
                          padding: 2,
                        }}
                        title={isSaved ? "Remove bookmark" : "Save story"}
                        aria-label={isSaved ? "Remove bookmark" : "Save story"}
                      >
                        <Bookmark size={14} fill={isSaved ? "currentColor" : "none"} />
                      </button>
                    </div>
                  </div>

                  {/* Title & Story Excerpt */}
                  <div onClick={() => openReader(item)} style={{ cursor: "pointer" }}>
                    <h3
                      style={{
                        fontFamily: "Anton, Impact, sans-serif",
                        fontWeight: 400,
                        fontSize: 20,
                        color: "#111111",
                        lineHeight: 1.08,
                        margin: "0 0 8px",
                        textTransform: "uppercase",
                        letterSpacing: "0.015em",
                      }}
                    >
                      {item.title}
                    </h3>

                    {hasImage ? (
                      <p
                        style={{
                          color: "#45423d",
                          fontSize: 13,
                          lineHeight: 1.55,
                          margin: 0,
                          display: "-webkit-box",
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {item.pullQuote ? `“${item.pullQuote}”` : item.content}
                      </p>
                    ) : (
                      <div style={{ display: "grid", gap: 8 }}>
                        {item.pullQuote && (
                          <p
                            style={{
                              margin: 0,
                              padding: "8px 12px",
                              borderLeft: "3px solid #b30d0d",
                              background: "#faf8f5",
                              color: "#1a1917",
                              fontSize: 13,
                              fontWeight: 600,
                              lineHeight: 1.5,
                            }}
                          >
                            “{item.pullQuote}”
                          </p>
                        )}
                        <p
                          style={{
                            color: "#4a4742",
                            fontSize: 13,
                            lineHeight: 1.6,
                            margin: 0,
                            display: "-webkit-box",
                            WebkitLineClamp: 5,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          {item.content}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Embedded Rounded Media Preview (only when story has an image) */}
                  {item.image && (
                    <div
                      onClick={() => openReader(item)}
                      style={{
                        height: imageHeight,
                        borderRadius: 10,
                        overflow: "hidden",
                        position: "relative",
                        cursor: "pointer",
                        background: "#f3f1ed",
                        border: "1px solid #e7e4de",
                      }}
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          display: "block",
                        }}
                      />
                      {item.isUserSubmitted && (
                        <div
                          style={{
                            position: "absolute",
                            top: 8,
                            right: 8,
                            background: "#b30d0d",
                            color: "#ffffff",
                            padding: "3px 7px",
                            borderRadius: 999,
                            fontSize: 8,
                            letterSpacing: "0.12em",
                            fontWeight: 700,
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <UserCheck size={10} /> YOUR POST
                        </div>
                      )}
                      {isRead && (
                        <span
                          style={{
                            position: "absolute",
                            bottom: 8,
                            left: 8,
                            background: "rgba(255, 255, 255, 0.94)",
                            color: "#111111",
                            padding: "2px 8px",
                            borderRadius: 999,
                            fontSize: 8,
                            fontWeight: 700,
                            letterSpacing: "0.1em",
                          }}
                        >
                          READ
                        </span>
                      )}
                    </div>
                  )}

                  {/* Status Pill Row for Text-Only User/Read Stories */}
                  {!item.image && (item.isUserSubmitted || isRead) && (
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {item.isUserSubmitted && (
                        <span
                          style={{
                            background: "#b30d0d",
                            color: "#ffffff",
                            padding: "2px 8px",
                            borderRadius: 999,
                            fontSize: 8,
                            letterSpacing: "0.12em",
                            fontWeight: 700,
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <UserCheck size={10} /> YOUR POST
                        </span>
                      )}
                      {isRead && (
                        <span
                          style={{
                            background: "#f2efea",
                            color: "#444",
                            padding: "2px 8px",
                            borderRadius: 999,
                            fontSize: 8,
                            fontWeight: 700,
                            letterSpacing: "0.1em",
                          }}
                        >
                          READ
                        </span>
                      )}
                    </div>
                  )}

                  {/* Bottom Engagement Rail */}
                  <div
                    style={{
                      paddingTop: 8,
                      borderTop: "1px solid #f0ede7",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <button
                        type="button"
                        onClick={() => toggleLike(item.id)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 5,
                          color: isLiked ? "#b30d0d" : "#6e6a64",
                          fontSize: 12,
                          fontWeight: 600,
                          padding: 0,
                        }}
                        title={isLiked ? "Unlike" : "Like"}
                      >
                        <Heart size={15} fill={isLiked ? "currentColor" : "none"} />
                        <span>{item.likes}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openReader(item)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 5,
                          color: "#6e6a64",
                          fontSize: 12,
                          padding: 0,
                        }}
                        title="Responses"
                      >
                        <MessageCircle size={14} />
                        <span>{item.comments.length}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => openReader(item)}
                      style={{
                        color: "#b30d0d",
                        fontSize: 10,
                        letterSpacing: "0.08em",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 3,
                      }}
                    >
                      Read Story <ChevronRight size={13} />
                    </button>
                  </div>

                  {item.isUserSubmitted && (
                    <div
                      style={{
                        paddingTop: 8,
                        borderTop: "1px dashed #e2ded6",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <span
                        style={{
                          fontSize: 9,
                          color: "#b30d0d",
                          letterSpacing: "0.1em",
                          textTransform: "uppercase",
                          fontWeight: 600,
                        }}
                      >
                        Manage
                      </span>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          type="button"
                          onClick={() => setEditingStory({ ...item })}
                          style={{
                            background: "#f7f5f2",
                            border: "1px solid #dcd8d0",
                            borderRadius: 6,
                            color: "#222",
                            padding: "4px 9px",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                            fontSize: 10,
                            fontWeight: 600,
                          }}
                        >
                          <Edit2 size={11} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          style={{
                            background: "rgba(179, 13, 13, 0.08)",
                            border: "1px solid rgba(179, 13, 13, 0.25)",
                            borderRadius: 6,
                            color: "#b30d0d",
                            padding: "4px 9px",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                            fontSize: 10,
                            fontWeight: 600,
                          }}
                        >
                          <Trash2 size={11} /> Delete
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          /* Timeline Story List View */
          <div style={{ display: "grid", gap: 16 }}>
            {filteredStories.map((item) => {
              const isLiked = likedIds.includes(item.id);
              const isSaved = bookmarkedIds.includes(item.id);
              return (
                <article
                  key={item.id}
                  className="archive-timeline-card"
                  style={{
                    gridTemplateColumns: item.image ? undefined : "minmax(90px, 120px) 1fr",
                  }}
                >
                  <div style={{ borderRight: "1px solid #eceae4", paddingRight: 16 }}>
                    <span
                      style={{
                        fontFamily: "Anton, Impact, sans-serif",
                        fontSize: 36,
                        lineHeight: 1,
                        color: "#b30d0d",
                        display: "block",
                      }}
                    >
                      {item.year}
                    </span>
                    <span
                      style={{
                        fontSize: 9,
                        letterSpacing: "0.14em",
                        color: "#6b6660",
                        textTransform: "uppercase",
                      }}
                    >
                      {item.category}
                    </span>
                  </div>

                  {item.image && (
                    <div
                      onClick={() => openReader(item)}
                      style={{
                        height: 135,
                        borderRadius: 10,
                        overflow: "hidden",
                        cursor: "pointer",
                        background: "#f3f1ed",
                      }}
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                      />
                    </div>
                  )}

                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
                      <span style={{ fontSize: 10, letterSpacing: "0.12em", color: "#6b6660", textTransform: "uppercase" }}>
                        {item.location} · BY {item.author.toUpperCase()} · {item.readTime}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(item.id)}
                        style={{ color: isSaved ? "#b30d0d" : "#888" }}
                        aria-label={isSaved ? "Remove bookmark" : "Save story"}
                      >
                        <Bookmark size={14} fill={isSaved ? "currentColor" : "none"} />
                      </button>
                    </div>

                    <h3
                      onClick={() => openReader(item)}
                      style={{
                        fontFamily: "Anton",
                        fontSize: 24,
                        margin: 0,
                        color: "#111111",
                        textTransform: "uppercase",
                        cursor: "pointer",
                      }}
                    >
                      {item.title}
                    </h3>

                    <p style={{ margin: 0, fontSize: 13, color: "#4a4742", lineHeight: 1.55 }}>
                      {item.pullQuote || item.content.slice(0, 150) + "…"}
                    </p>

                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 6 }}>
                      <div style={{ display: "flex", gap: 14 }}>
                        <button
                          onClick={() => toggleLike(item.id)}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                            color: isLiked ? "#b30d0d" : "#6e6a64",
                            fontSize: 12,
                          }}
                        >
                          <Heart size={14} fill={isLiked ? "currentColor" : "none"} /> {item.likes}
                        </button>
                        <button
                          onClick={() => openReader(item)}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                            color: "#6e6a64",
                            fontSize: 12,
                          }}
                        >
                          <MessageCircle size={14} /> {item.comments.length}
                        </button>
                      </div>
                      <button
                        onClick={() => openReader(item)}
                        style={{
                          color: "#b30d0d",
                          fontSize: 10,
                          letterSpacing: "0.12em",
                          fontWeight: 700,
                          textTransform: "uppercase",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                        }}
                      >
                        Read Story <ChevronRight size={13} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Interactive Story Reader Modal */}
      {readingStory && (
        <StoryReaderModal
          story={readingStory}
          stories={filteredStories.length > 0 ? filteredStories : stories}
          isLiked={likedIds.includes(readingStory.id)}
          isBookmarked={bookmarkedIds.includes(readingStory.id)}
          onClose={() => setReadingStory(null)}
          onSelectStory={(next) => openReader(next)}
          onToggleLike={toggleLike}
          onToggleBookmark={toggleBookmark}
          onAddComment={handleAddComment}
        />
      )}

      {/* Edit Story Modal */}
      {editingStory && (
        <div className="drawer-backdrop" onClick={() => setEditingStory(null)}>
          <aside
            className="cart-drawer"
            style={{ width: "min(520px, 100%)", overflowY: "auto", maxHeight: "100vh" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-head">
              <div>
                <p className="eyebrow">POST MANAGEMENT</p>
                <h3>EDIT YOUR STORY</h3>
              </div>
              <button onClick={() => setEditingStory(null)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleEdit} style={{ display: "grid", gap: 14, marginTop: 20 }}>
              <div>
                <label className="eyebrow" style={{ display: "block", marginBottom: 6, color: "#333" }}>
                  Story Title
                </label>
                <input
                  required
                  value={editingStory.title}
                  onChange={(e) =>
                    setEditingStory({ ...editingStory, title: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: 12,
                    background: "#fff",
                    color: "#111",
                    border: "1px solid #ccc",
                  }}
                />
              </div>
              <div>
                <label className="eyebrow" style={{ display: "block", marginBottom: 6, color: "#333" }}>
                  Category
                </label>
                <select
                  value={editingStory.category}
                  onChange={(e) =>
                    setEditingStory({ ...editingStory, category: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: 12,
                    background: "#fff",
                    color: "#111",
                    border: "1px solid #ccc",
                    marginBottom: 14,
                  }}
                >
                  {ARCHIVE_CATEGORY_META.filter((c) => c.id !== "ALL").map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <label className="eyebrow" style={{ display: "block", marginBottom: 6, color: "#333" }}>
                  Featured Kit (Optional)
                </label>
                <input
                  value={editingStory.kit || ""}
                  onChange={(e) =>
                    setEditingStory({ ...editingStory, kit: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: 12,
                    background: "#fff",
                    color: "#111",
                    border: "1px solid #ccc",
                  }}
                />
              </div>
              <div>
                <label className="eyebrow" style={{ display: "block", marginBottom: 6, color: "#333" }}>
                  Your Story
                </label>
                <textarea
                  required
                  rows={6}
                  value={editingStory.content}
                  onChange={(e) =>
                    setEditingStory({ ...editingStory, content: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: 12,
                    background: "#fff",
                    color: "#111",
                    border: "1px solid #ccc",
                    resize: "vertical",
                  }}
                />
              </div>
              <button
                className="pink-button"
                type="submit"
                style={{ marginTop: 8, width: "100%", justifyContent: "center" }}
              >
                Save Changes <Send size={16} />
              </button>
            </form>
          </aside>
        </div>
      )}

      {/* Submit Story Form */}
      {submitOpen && (
        <div className="drawer-backdrop" onClick={() => setSubmitOpen(false)}>
          <aside
            className="cart-drawer"
            style={{ width: "min(580px, 100%)", overflow: "auto", maxHeight: "100vh" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                background: "var(--pink)",
                margin: "-35px -30px 0",
                padding: "28px 30px 22px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div>
                <p
                  style={{
                    color: "rgba(255,255,255,0.75)",
                    fontSize: 9,
                    letterSpacing: "0.2em",
                    margin: "0 0 4px",
                  }}
                >
                  ZOID ARCHIVES
                </p>
                <h3
                  style={{
                    color: "#fff",
                    fontFamily: "Anton",
                    fontWeight: 400,
                    fontSize: 28,
                    margin: 0,
                  }}
                >
                  TELL YOUR STORY
                </h3>
              </div>
              <button onClick={() => setSubmitOpen(false)} style={{ color: "#fff" }}>
                <X size={22} />
              </button>
            </div>

            <p style={{ color: "#666", fontSize: 13, lineHeight: 1.6, margin: "24px 0 20px" }}>
              Every jersey carries a memory. Share yours with the ZOID community —
              from Lagos pitches to European stadiums.
            </p>

            <form onSubmit={handleSubmit} style={{ display: "grid", gap: 16 }}>
              <div>
                <label className="eyebrow" style={{ display: "block", marginBottom: 6, color: "#333" }}>
                  Story Title *
                </label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. My First World Cup Jersey"
                  style={{
                    width: "100%",
                    padding: 12,
                    background: "#fff",
                    color: "#111",
                    border: "1px solid #ccc",
                    fontSize: 13,
                  }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label className="eyebrow" style={{ display: "block", marginBottom: 6, color: "#333" }}>
                    Your Name *
                  </label>
                  <input
                    required
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="e.g. Tunde O."
                    style={{
                      width: "100%",
                      padding: 12,
                      background: "#fff",
                      color: "#111",
                      border: "1px solid #ccc",
                      fontSize: 13,
                    }}
                  />
                </div>
                <div>
                  <label className="eyebrow" style={{ display: "block", marginBottom: 6, color: "#333" }}>
                    Location
                  </label>
                  <input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Lagos, Nigeria"
                    style={{
                      width: "100%",
                      padding: 12,
                      background: "#fff",
                      color: "#111",
                      border: "1px solid #ccc",
                      fontSize: 13,
                    }}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label className="eyebrow" style={{ display: "block", marginBottom: 6, color: "#333" }}>
                    Year
                  </label>
                  <input
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    placeholder="2026"
                    style={{
                      width: "100%",
                      padding: 12,
                      background: "#fff",
                      color: "#111",
                      border: "1px solid #ccc",
                      fontSize: 13,
                    }}
                  />
                </div>
                <div>
                  <label className="eyebrow" style={{ display: "block", marginBottom: 6, color: "#333" }}>
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    style={{
                      width: "100%",
                      padding: 12,
                      background: "#fff",
                      color: "#111",
                      border: "1px solid #ccc",
                      fontSize: 13,
                    }}
                  >
                    {ARCHIVE_CATEGORY_META.filter((c) => c.id !== "ALL").map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="eyebrow" style={{ display: "block", marginBottom: 6, color: "#333" }}>
                  Featured Kit (Optional)
                </label>
                <input
                  value={kit}
                  onChange={(e) => setKit(e.target.value)}
                  placeholder="e.g. Brazil 1998 Home"
                  style={{
                    width: "100%",
                    padding: 12,
                    background: "#fff",
                    color: "#111",
                    border: "1px solid #ccc",
                    fontSize: 13,
                  }}
                />
              </div>

              <div>
                <label className="eyebrow" style={{ display: "block", marginBottom: 8, color: "#333" }}>
                  Choose Cover Kit Visual (Optional)
                </label>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: 8,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setCoverImage("")}
                    style={{
                      padding: 6,
                      border: coverImage === "" ? "2px solid var(--pink)" : "1px solid #ccc",
                      height: 62,
                      background: "#faf8f5",
                      color: "#333",
                      fontSize: 9,
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      display: "grid",
                      placeItems: "center",
                      textAlign: "center",
                    }}
                    title="Text Only (No Picture)"
                  >
                    Text Only
                  </button>
                  {COVER_PRESETS.map((preset) => {
                    const selected = coverImage === preset.url;
                    return (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => setCoverImage(preset.url)}
                        style={{
                          padding: 0,
                          border: selected
                            ? "2px solid var(--pink)"
                            : "1px solid #ccc",
                          overflow: "hidden",
                          position: "relative",
                          height: 62,
                          background: "#111",
                        }}
                        title={preset.label}
                      >
                        <img
                          src={preset.url}
                          alt={preset.label}
                          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="eyebrow" style={{ display: "block", marginBottom: 6, color: "#333" }}>
                  Highlight Quote (Optional)
                </label>
                <input
                  value={pullQuote}
                  onChange={(e) => setPullQuote(e.target.value)}
                  placeholder="One memorable line from your story…"
                  style={{
                    width: "100%",
                    padding: 12,
                    background: "#fff",
                    color: "#111",
                    border: "1px solid #ccc",
                    fontSize: 13,
                  }}
                />
              </div>

              <div>
                <label className="eyebrow" style={{ display: "block", marginBottom: 6, color: "#333" }}>
                  Your Story *
                </label>
                <textarea
                  required
                  rows={6}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Share what this kit or moment meant to you — the pitch, the person, the feeling…"
                  style={{
                    width: "100%",
                    padding: 12,
                    background: "#fff",
                    color: "#111",
                    border: "1px solid #ccc",
                    resize: "vertical",
                    fontSize: 13,
                  }}
                />
              </div>

              <button
                className="pink-button"
                type="submit"
                style={{ marginTop: 10, width: "100%", justifyContent: "center", minHeight: 50 }}
              >
                Submit to ZOID Archives <Send size={16} />
              </button>
            </form>
          </aside>
        </div>
      )}

      {/* Footer */}
      <footer className="footer">
        <div className="footer-topline">
          <span>ZOID / LAGOS</span>
          <span>KEEP IT GOING</span>
        </div>
        <div className="footer-core">
          <Link className="footer-wordmark" href="/">
            <img src={MARK} alt="" />
            <span>ZOID</span>
          </Link>
          <p>Archive-led sportswear from Lagos</p>
          <button
            type="button"
            className="footer-cta"
            onClick={() => setSubmitOpen(true)}
          >
            Tell Your Story <ArrowDownRight size={16} />
          </button>
        </div>
        <div className="footer-bottom">
          <span>© ZOID / 2026</span>
          <span>Lagos — Nigeria</span>
          <span>
            Hotline:{" "}
            <a
              href="tel:09020711737"
              style={{ color: "var(--pink)", fontWeight: 700, textDecoration: "none" }}
            >
              09020711737
            </a>
          </span>
        </div>
      </footer>
    </main>
  );
}
