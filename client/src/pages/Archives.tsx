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
  stories: "zoid_archive_stories_v2",
  legacyStories: "zoid_archive_stories_v1",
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
  // Preserve any user-submitted stories from v1 while migrating to new divisions
  const legacy = readStored<ArchiveStory[]>(STORAGE_KEYS.legacyStories, []);
  const validCategories = new Set<string>(["ZOID SPORTS", "ZOID TRACK", "ZOID COURT"]);
  const migratedUserStories = legacy
    .filter((s) => s.isUserSubmitted)
    .map((s) => ({
      ...s,
      category: validCategories.has(s.category) ? s.category : "ZOID SPORTS",
    }));
  return [...migratedUserStories, ...INITIAL_STORIES];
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
      image: coverImage,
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
    <main className="zoid-shell collection-page" style={{ background: "#0b0b0b", color: "#f4f0ea" }}>
      <Navbar mobileMenu={mobileMenu} setMobileMenu={setMobileMenu} />

      {/* Intro Header */}
      <div className="collection-intro">
        <div>
          <Link className="back-link" href="/" style={{ pointerEvents: "none", opacity: 0.7 }}>
            ZOID ARCHIVES · DOSSIER INDEX
          </Link>
          <p className="eyebrow">COMMUNITY & FOOTBALL MEMORY</p>
          <h1>
            ZOID
            <br />
            <span>ARCHIVES</span>
          </h1>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <p className="collection-note">
            <strong>Stories from the pitch and the street.</strong> Every jersey
            carries a memory. Explore the interactive dossier, save favorites, or
            submit your own.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <button
              className="pink-button"
              onClick={() => setSubmitOpen(true)}
              style={{ width: "fit-content" }}
            >
              Tell Your Story <Plus size={16} />
            </button>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                background: "#141414",
                border: "1px solid #333",
                padding: "8px 12px",
                gap: 8,
              }}
            >
              <Search size={14} style={{ color: "#888" }} />
              <input
                type="text"
                placeholder="Search title, kit, city, year..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  color: "#fff",
                  fontSize: 12,
                  minWidth: 185,
                }}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  style={{ background: "transparent", border: "none", color: "#888", padding: 0 }}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Featured Story Spotlight */}
      {currentSpotlight && !hasActiveFilters && (
        <section
          aria-label="Featured Story Spotlight"
          style={{
            padding: "36px clamp(24px, 6vw, 96px) 12px",
            background: "#0c0c0c",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              background: "#141414",
              border: "1px solid #262422",
              overflow: "hidden",
            }}
          >
            {/* Spotlight Image */}
            <div
              onClick={() => openReader(currentSpotlight)}
              style={{
                position: "relative",
                minHeight: 340,
                maxHeight: 420,
                cursor: "pointer",
                overflow: "hidden",
                background: "#090909",
              }}
            >
              <img
                src={currentSpotlight.image}
                alt={currentSpotlight.title}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                  transition: "transform 0.5s ease",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(180deg, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.75) 100%)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: 16,
                  left: 16,
                  background: "var(--pink)",
                  color: "#fff",
                  padding: "5px 10px",
                  fontSize: 9,
                  letterSpacing: "0.18em",
                  fontWeight: 700,
                }}
              >
                FEATURED DOSSIER · {currentSpotlight.year}
              </div>
              {currentSpotlight.kit && (
                <div
                  style={{
                    position: "absolute",
                    bottom: 16,
                    left: 16,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    background: "rgba(10,10,10,0.85)",
                    border: "1px solid rgba(255,255,255,0.16)",
                    padding: "6px 10px",
                    fontSize: 10,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                  }}
                >
                  <Shirt size={12} style={{ color: "var(--pink)" }} />
                  {currentSpotlight.kit}
                </div>
              )}
            </div>

            {/* Spotlight Copy & Controls */}
            <div
              style={{
                padding: "32px clamp(24px, 4vw, 44px)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 20,
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    marginBottom: 14,
                  }}
                >
                  <span
                    style={{
                      fontSize: 9,
                      letterSpacing: "0.18em",
                      color: "var(--pink)",
                      fontWeight: 700,
                      textTransform: "uppercase",
                    }}
                  >
                    {currentSpotlight.category} · {currentSpotlight.location}
                  </span>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      fontSize: 10,
                      color: "#8f8b85",
                    }}
                  >
                    <Clock size={12} /> {currentSpotlight.readTime}
                  </span>
                </div>

                <h2
                  onClick={() => openReader(currentSpotlight)}
                  style={{
                    fontFamily: "Anton, Impact, sans-serif",
                    fontWeight: 400,
                    fontSize: "clamp(34px, 4vw, 52px)",
                    lineHeight: 0.94,
                    textTransform: "uppercase",
                    margin: "0 0 16px",
                    cursor: "pointer",
                  }}
                >
                  {currentSpotlight.title}
                </h2>

                <p
                  style={{
                    color: "#c5c0b8",
                    fontSize: 14,
                    lineHeight: 1.65,
                    margin: "0 0 16px",
                    borderLeft: "2px solid var(--pink)",
                    paddingLeft: 14,
                  }}
                >
                  {currentSpotlight.pullQuote || currentSpotlight.content.slice(0, 160) + "…"}
                </p>

                <p style={{ fontSize: 11, color: "#88837c", margin: 0 }}>
                  By <strong style={{ color: "#e8e4dc" }}>{currentSpotlight.author}</strong> ·{" "}
                  {currentSpotlight.likes} likes · {currentSpotlight.comments.length} responses
                </p>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 14,
                  paddingTop: 18,
                  borderTop: "1px solid #262422",
                }}
              >
                <button
                  className="pink-button"
                  onClick={() => openReader(currentSpotlight)}
                >
                  Read Full Dossier <ChevronRight size={15} />
                </button>

                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 10, letterSpacing: "0.14em", color: "#777" }}>
                    {String((spotlightIndex % featuredStories.length) + 1).padStart(2, "0")} /{" "}
                    {String(featuredStories.length).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setSpotlightIndex((i) =>
                        i === 0 ? featuredStories.length - 1 : i - 1
                      )
                    }
                    style={{
                      width: 34,
                      height: 34,
                      border: "1px solid rgba(255,255,255,0.22)",
                      display: "grid",
                      placeItems: "center",
                    }}
                    aria-label="Previous featured story"
                  >
                    <ChevronLeft size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSpotlightIndex((i) => (i + 1) % featuredStories.length)
                    }
                    style={{
                      width: 34,
                      height: 34,
                      border: "1px solid rgba(255,255,255,0.22)",
                      display: "grid",
                      placeItems: "center",
                    }}
                    aria-label="Next featured story"
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Archive Divisions Selector */}
      <section
        aria-label="Archive Divisions"
        style={{
          padding: "28px clamp(24px, 6vw, 96px) 0",
          background: "#0b0b0b",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 8,
            marginBottom: 14,
          }}
        >
          <span
            style={{
              fontSize: 9,
              letterSpacing: "0.22em",
              color: "#8f8a82",
              fontWeight: 700,
              textTransform: "uppercase",
            }}
          >
            SELECT ARCHIVE DIVISION
          </span>
          <span
            style={{
              fontSize: 10,
              letterSpacing: "0.14em",
              color: "var(--pink)",
              fontWeight: 700,
              textTransform: "uppercase",
            }}
          >
            FIELD · TRACK · COURT
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 12,
          }}
        >
          {ARCHIVE_CATEGORY_META.map((cat) => {
            const isActive = activeCategory === cat.id;
            const Icon = DIVISION_ICONS[cat.id];
            const count = categoryCounts[cat.id] ?? 0;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                style={{
                  position: "relative",
                  textAlign: "left",
                  padding: "18px 20px",
                  background: isActive
                    ? "linear-gradient(135deg, rgba(179, 13, 13, 0.22) 0%, #161414 70%)"
                    : "#121212",
                  border: isActive ? "1px solid var(--pink)" : "1px solid #242220",
                  borderTop: isActive ? "3px solid var(--pink)" : "3px solid #242220",
                  color: "#f4f0ea",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 12,
                  transition: "all 0.22s ease",
                  cursor: "pointer",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
                  }}
                >
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      fontSize: 9,
                      letterSpacing: "0.18em",
                      color: isActive ? "var(--pink)" : "#7c7770",
                      fontWeight: 700,
                    }}
                  >
                    <Icon size={12} />
                    {cat.code}
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      letterSpacing: "0.12em",
                      padding: "3px 8px",
                      background: isActive ? "var(--pink)" : "#1b1a18",
                      color: isActive ? "#fff" : "#9c968e",
                      border: isActive ? "1px solid var(--pink)" : "1px solid #2d2b28",
                    }}
                  >
                    {String(count).padStart(2, "0")}
                  </span>
                </div>

                <div>
                  <div
                    style={{
                      fontFamily: "Anton, Impact, sans-serif",
                      fontSize: 24,
                      lineHeight: 1.02,
                      letterSpacing: "0.02em",
                      textTransform: "uppercase",
                      color: isActive ? "#fff" : "#e2ddd5",
                      marginBottom: 6,
                    }}
                  >
                    {cat.label}
                  </div>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 11,
                      lineHeight: 1.45,
                      color: isActive ? "#d6d0c8" : "#86817a",
                    }}
                  >
                    {cat.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Interactive Filter, Sort & View Toolbar */}
      <div
        style={{
          padding: "14px clamp(24px, 6vw, 96px)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 14,
          background: "#0e0e0e",
          borderBottom: "1px solid #1f1f1f",
          borderTop: "1px solid #1a1a1a",
          marginTop: 20,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span
            style={{
              fontSize: 10,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: "#858079",
              fontWeight: 700,
            }}
          >
            ACTIVE DIVISION:
          </span>
          <span
            style={{
              fontSize: 10,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#fff",
              background: "var(--pink)",
              padding: "4px 10px",
              fontWeight: 700,
            }}
          >
            {activeCategory === "ALL" ? "ALL ARCHIVES" : activeCategory}
          </span>
        </div>

        {/* Right Controls: Saved Toggle, Sort, View Mode */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => setSavedOnly((v) => !v)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 12px",
              border: `1px solid ${savedOnly ? "var(--pink)" : "#2d2d2d"}`,
              background: savedOnly ? "rgba(179, 13, 13, 0.14)" : "#151515",
              color: savedOnly ? "#fff" : "#bbb",
              fontSize: 10,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              fontWeight: 700,
            }}
          >
            <Bookmark size={13} fill={savedOnly ? "var(--pink)" : "none"} />
            Saved ({bookmarkedIds.length})
          </button>

          <select
            aria-label="Sort stories"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            style={{
              background: "#151515",
              border: "1px solid #2d2d2d",
              color: "#e6e2da",
              padding: "8px 12px",
              fontSize: 10,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              fontWeight: 600,
            }}
          >
            <option value="newest">Sort: Latest Year</option>
            <option value="liked">Sort: Most Liked</option>
            <option value="discussed">Sort: Most Discussed</option>
            <option value="chronological">Sort: Chronological (Oldest)</option>
          </select>

          <div
            style={{
              display: "inline-flex",
              border: "1px solid #2d2d2d",
              background: "#151515",
            }}
            aria-label="View mode"
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              style={{
                padding: "8px 10px",
                background: viewMode === "grid" ? "var(--pink)" : "transparent",
                color: viewMode === "grid" ? "#fff" : "#888",
                display: "grid",
                placeItems: "center",
              }}
              title="Editorial Grid View"
              aria-label="Grid view"
            >
              <LayoutGrid size={14} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("timeline")}
              style={{
                padding: "8px 10px",
                background: viewMode === "timeline" ? "var(--pink)" : "transparent",
                color: viewMode === "timeline" ? "#fff" : "#888",
                display: "grid",
                placeItems: "center",
              }}
              title="Timeline Dossier View"
              aria-label="Timeline view"
            >
              <List size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Results Count Bar */}
      <div
        style={{
          padding: "16px clamp(24px, 6vw, 96px) 0",
          background: "#0e0e0e",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 10,
          letterSpacing: "0.14em",
          color: "#858079",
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
              color: "var(--pink)",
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

      {/* Stories Grid or Timeline View */}
      <section style={{ padding: "28px clamp(24px, 6vw, 96px) 120px", background: "#0e0e0e" }}>
        {filteredStories.length === 0 ? (
          <div
            style={{
              padding: "80px 24px",
              textAlign: "center",
              border: "1px dashed #2b2926",
              background: "#121212",
            }}
          >
            <p className="eyebrow" style={{ color: "var(--pink)" }}>
              NO MATCHING DOSSIERS
            </p>
            <h2
              style={{
                fontFamily: "Anton, Impact, sans-serif",
                fontWeight: 400,
                fontSize: "clamp(38px, 6vw, 64px)",
                margin: "0 0 14px",
                textTransform: "uppercase",
              }}
            >
              NOTHING IN THIS ARCHIVE SLICE
            </h2>
            <p style={{ color: "#8c8780", fontSize: 13, marginBottom: 24 }}>
              Try clearing your search or switching categories—or be the first to
              write this memory.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <button className="ghost-button" onClick={resetFilters}>
                Reset Filters
              </button>
              <button className="pink-button" onClick={() => setSubmitOpen(true)}>
                Tell Your Story <Plus size={15} />
              </button>
            </div>
          </div>
        ) : viewMode === "grid" ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
              gap: 28,
            }}
          >
            {filteredStories.map((item) => {
              const isLiked = likedIds.includes(item.id);
              const isSaved = bookmarkedIds.includes(item.id);
              const isRead = readIds.includes(item.id);
              return (
                <article
                  key={item.id}
                  style={{
                    background: "#141414",
                    border: "1px solid #242220",
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                    transition: "transform 0.25s ease, border-color 0.25s ease",
                  }}
                  className="archive-card-item"
                >
                  {/* Card Image Stage */}
                  <div
                    onClick={() => openReader(item)}
                    style={{
                      height: 245,
                      position: "relative",
                      cursor: "pointer",
                      overflow: "hidden",
                      background: "#090909",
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
                        transition: "transform 0.4s ease",
                      }}
                    />

                    {/* Top-left Division Tag */}
                    <div
                      style={{
                        position: "absolute",
                        top: 12,
                        left: 12,
                        background: "rgba(10, 10, 10, 0.86)",
                        border: "1px solid rgba(255,255,255,0.18)",
                        borderLeft: "3px solid var(--pink)",
                        color: "#f4f0ea",
                        padding: "5px 9px",
                        fontSize: 9,
                        letterSpacing: "0.14em",
                        fontWeight: 700,
                        textTransform: "uppercase",
                      }}
                    >
                      {item.category}
                    </div>

                    {/* Top-right Bookmark & User-submitted tag */}
                    <div
                      style={{
                        position: "absolute",
                        top: 12,
                        right: 12,
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      {item.isUserSubmitted && (
                        <div
                          style={{
                            background: "var(--pink)",
                            color: "#fff",
                            padding: "4px 8px",
                            fontSize: 8,
                            letterSpacing: "0.14em",
                            fontWeight: 700,
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <UserCheck size={11} /> YOUR POST
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleBookmark(item.id);
                        }}
                        style={{
                          width: 30,
                          height: 30,
                          background: "rgba(10, 10, 10, 0.82)",
                          border: "1px solid rgba(255,255,255,0.18)",
                          color: isSaved ? "var(--pink)" : "#ddd",
                          display: "grid",
                          placeItems: "center",
                        }}
                        title={isSaved ? "Remove bookmark" : "Save story"}
                        aria-label={isSaved ? "Remove bookmark" : "Save story"}
                      >
                        <Bookmark size={13} fill={isSaved ? "currentColor" : "none"} />
                      </button>
                    </div>

                    {/* Bottom-left Read badge */}
                    {isRead && (
                      <div
                        style={{
                          position: "absolute",
                          bottom: 10,
                          left: 12,
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        <span
                          style={{
                            background: "rgba(242,240,235,0.92)",
                            color: "#111",
                            padding: "3px 7px",
                            fontSize: 8,
                            fontWeight: 700,
                            letterSpacing: "0.12em",
                          }}
                        >
                          READ
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Card Content Body */}
                  <div style={{ padding: "22px 24px", display: "flex", flexDirection: "column", flex: 1 }}>
                    <p
                      style={{
                        fontSize: 10,
                        letterSpacing: "0.14em",
                        color: "#888",
                        textTransform: "uppercase",
                        margin: "0 0 8px",
                      }}
                    >
                      {item.location} ·{" "}
                      <strong style={{ color: "#bbb" }}>
                        BY {item.author.toUpperCase()}
                      </strong>
                    </p>

                    <h3
                      onClick={() => openReader(item)}
                      style={{
                        fontFamily: "Anton",
                        fontSize: 24,
                        color: "#fff",
                        lineHeight: 1.08,
                        margin: "0 0 12px",
                        cursor: "pointer",
                        textTransform: "uppercase",
                        letterSpacing: "0.02em",
                      }}
                    >
                      {item.title}
                    </h3>

                    <p
                      style={{
                        color: "#9a958e",
                        fontSize: 13,
                        lineHeight: 1.6,
                        margin: "0 0 20px",
                        display: "-webkit-box",
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {item.pullQuote ? `“${item.pullQuote}”` : item.content}
                    </p>

                    {/* Bottom Action Rail */}
                    <div
                      style={{
                        marginTop: "auto",
                        paddingTop: 16,
                        borderTop: "1px solid #242220",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                        <button
                          onClick={() => toggleLike(item.id)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 5,
                            color: isLiked ? "var(--pink)" : "#888",
                            fontSize: 12,
                            fontWeight: 600,
                            padding: 0,
                          }}
                          title={isLiked ? "Unlike" : "Like"}
                        >
                          <Heart size={16} fill={isLiked ? "currentColor" : "none"} />
                          <span>{item.likes}</span>
                        </button>

                        <button
                          onClick={() => openReader(item)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 5,
                            color: "#888",
                            fontSize: 12,
                            padding: 0,
                          }}
                          title="Responses"
                        >
                          <MessageCircle size={15} />
                          <span>{item.comments.length}</span>
                        </button>
                      </div>

                      <button
                        onClick={() => openReader(item)}
                        style={{
                          color: "var(--pink)",
                          fontSize: 10,
                          letterSpacing: "0.14em",
                          fontWeight: 700,
                          textTransform: "uppercase",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                        }}
                      >
                        Read <ChevronRight size={13} />
                      </button>
                    </div>

                    {item.isUserSubmitted && (
                      <div
                        style={{
                          marginTop: 14,
                          paddingTop: 12,
                          borderTop: "1px dashed #2a2a2a",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <span
                          style={{
                            fontSize: 9,
                            color: "var(--pink)",
                            letterSpacing: "0.12em",
                            textTransform: "uppercase",
                            fontWeight: 600,
                          }}
                        >
                          Post Management
                        </span>
                        <div style={{ display: "flex", gap: 8 }}>
                          <button
                            onClick={() => setEditingStory({ ...item })}
                            style={{
                              background: "#1c1c1c",
                              border: "1px solid #333",
                              color: "#ccc",
                              padding: "4px 10px",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                              fontSize: 10,
                              fontWeight: 600,
                            }}
                          >
                            <Edit2 size={12} /> Edit
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            style={{
                              background: "rgba(179, 13, 13, 0.1)",
                              border: "1px solid rgba(179, 13, 13, 0.3)",
                              color: "var(--pink)",
                              padding: "4px 10px",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                              fontSize: 10,
                              fontWeight: 600,
                            }}
                          >
                            <Trash2 size={12} /> Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* Timeline / Dossier List View */
          <div style={{ display: "grid", gap: 18 }}>
            {filteredStories.map((item) => {
              const isLiked = likedIds.includes(item.id);
              const isSaved = bookmarkedIds.includes(item.id);
              return (
                <article
                  key={item.id}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(90px, 120px) minmax(160px, 220px) 1fr",
                    gap: 20,
                    background: "#141414",
                    border: "1px solid #242220",
                    padding: 18,
                    alignItems: "center",
                  }}
                >
                  <div style={{ borderRight: "1px solid #272523", paddingRight: 16 }}>
                    <span
                      style={{
                        fontFamily: "Anton, Impact, sans-serif",
                        fontSize: 38,
                        lineHeight: 1,
                        color: "var(--pink)",
                        display: "block",
                      }}
                    >
                      {item.year}
                    </span>
                    <span
                      style={{
                        fontSize: 9,
                        letterSpacing: "0.14em",
                        color: "#888",
                        textTransform: "uppercase",
                      }}
                    >
                      {item.category}
                    </span>
                  </div>

                  <div
                    onClick={() => openReader(item)}
                    style={{ height: 140, overflow: "hidden", cursor: "pointer", background: "#090909" }}
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    />
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
                      <span style={{ fontSize: 10, letterSpacing: "0.14em", color: "#888", textTransform: "uppercase" }}>
                        {item.location} · BY {item.author.toUpperCase()} · {item.readTime}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(item.id)}
                        style={{ color: isSaved ? "var(--pink)" : "#888" }}
                        aria-label={isSaved ? "Remove bookmark" : "Save story"}
                      >
                        <Bookmark size={14} fill={isSaved ? "currentColor" : "none"} />
                      </button>
                    </div>

                    <h3
                      onClick={() => openReader(item)}
                      style={{
                        fontFamily: "Anton",
                        fontSize: 26,
                        margin: 0,
                        textTransform: "uppercase",
                        cursor: "pointer",
                      }}
                    >
                      {item.title}
                    </h3>

                    <p style={{ margin: 0, fontSize: 13, color: "#9e9991", lineHeight: 1.55 }}>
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
                            color: isLiked ? "var(--pink)" : "#888",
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
                            color: "#888",
                            fontSize: 12,
                          }}
                        >
                          <MessageCircle size={14} /> {item.comments.length}
                        </button>
                      </div>
                      <button
                        onClick={() => openReader(item)}
                        style={{
                          color: "var(--pink)",
                          fontSize: 10,
                          letterSpacing: "0.14em",
                          fontWeight: 700,
                          textTransform: "uppercase",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                        }}
                      >
                        Open Dossier <ChevronRight size={13} />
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
                  Choose Cover Kit Visual
                </label>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: 8,
                  }}
                >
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
