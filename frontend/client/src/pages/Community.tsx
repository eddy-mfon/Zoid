import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import {
  ArrowRight,
  BadgeCheck,
  Calendar,
  MapPin,
  PenLine,
  UserPlus,
  X,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import AppSidebar from "@/components/AppSidebar";
import PostComposer from "@/components/community/PostComposer";
import CommunityPostCard from "@/components/community/CommunityPostCard";
import {
  COMMUNITY_EVENTS,
  INITIAL_POSTS,
  TOP_MEMBERS,
  type CommunityPost,
} from "@/lib/communityData";
import { useAuth } from "@/contexts/AuthContext";

type CommunityTab = "Home" | "People" | "Events";

const STORAGE_KEYS = {
  posts: "zoid_community_posts_v2",
  likes: "zoid_community_likes_v1",
  reposts: "zoid_community_reposts_v1",
  bookmarks: "zoid_community_bookmarks_v1",
  following: "zoid_community_following_v1",
  rsvps: "zoid_community_rsvps_v1",
};

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function Community() {
  const { user, isLoggedIn } = useAuth();
  const [, setLocation] = useLocation();
  const composerInputRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<CommunityTab>(() => {
    if (typeof window !== "undefined") {
      const tab = new URLSearchParams(window.location.search).get("tab");
      if (tab === "people") return "People";
      if (tab === "events") return "Events";
    }
    return "Home";
  });
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [posts, setPosts] = useState<CommunityPost[]>(() =>
    readStored(STORAGE_KEYS.posts, INITIAL_POSTS)
  );
  const [likedIds, setLikedIds] = useState<string[]>(() =>
    readStored(STORAGE_KEYS.likes, [])
  );
  const [repostedIds, setRepostedIds] = useState<string[]>(() =>
    readStored(STORAGE_KEYS.reposts, [])
  );
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() =>
    readStored(STORAGE_KEYS.bookmarks, [])
  );
  const [followingIds, setFollowingIds] = useState<string[]>(() =>
    readStored(STORAGE_KEYS.following, ["m1"])
  );
  const [rsvpIds, setRsvpIds] = useState<string[]>(() =>
    readStored(STORAGE_KEYS.rsvps, [])
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.posts, JSON.stringify(posts));
  }, [posts]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.likes, JSON.stringify(likedIds));
  }, [likedIds]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.reposts, JSON.stringify(repostedIds));
  }, [repostedIds]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(bookmarkedIds));
    window.dispatchEvent(new CustomEvent("zoid:bookmarks-changed"));
  }, [bookmarkedIds]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.following, JSON.stringify(followingIds));
  }, [followingIds]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.rsvps, JSON.stringify(rsvpIds));
  }, [rsvpIds]);

  const focusComposer = () => {
    if (activeTab !== "Home") {
      setActiveTab("Home");
    }
    setTimeout(() => {
      composerInputRef.current?.focus();
      composerInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  };

  const toggleId = (
    id: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCreatePost = ({
    content,
    image,
  }: {
    content: string;
    image?: string;
  }) => {
    const authorName = user?.name || "ZOID Member";
    const initials = authorName
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("");
    const extractedTags = content.match(/#[a-zA-Z0-9_]+/g) || ["#ZoidCommunity"];

    const newPost: CommunityPost = {
      id: `user-${Date.now()}`,
      author: authorName,
      handle: `@${authorName.toLowerCase().replace(/\s+/g, "_")}`,
      role: "Community Member",
      verified: isLoggedIn,
      avatarInitials: initials || "ZM",
      avatarColor: "#b30d0d",
      timeAgo: "Just now",
      category: "Home",
      content,
      hashtags: extractedTags,
      image,
      likes: 0,
      reposts: 0,
      comments: [],
      isUserCreated: true,
    };

    setPosts((prev) => [newPost, ...prev]);
    toast.success("Post published to ZOID Community");
  };

  const handleAddComment = (postId: string, text: string) => {
    const authorName = user?.name || "ZOID Member";
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: [
                ...post.comments,
                {
                  id: `c-${Date.now()}`,
                  author: authorName,
                  role: "Member",
                  text,
                  createdAt: "Just now",
                },
              ],
            }
          : post
      )
    );
    toast.success("Reply added");
  };

  const handleDeletePost = (id: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== id));
    toast.success("Post removed");
  };

  const filteredPosts = useMemo(() => {
    let list = posts;
    if (activeTag) {
      const normalized = activeTag.toLowerCase();
      list = list.filter(
        (p) =>
          p.hashtags.some((h) => h.toLowerCase() === normalized) ||
          p.content.toLowerCase().includes(normalized)
      );
    }
    return list;
  }, [posts, activeTag]);

  const handleTagClick = (tag: string) => {
    setActiveTag((prev) => (prev === tag ? null : tag));
    if (activeTab === "People" || activeTab === "Events") {
      setActiveTab("Home");
    }
  };

  const trendingTags = useMemo(() => {
    const counts = new Map<string, number>();
    posts.forEach((p) => {
      p.hashtags.forEach((tag) => {
        counts.set(tag, (counts.get(tag) || 0) + 1);
      });
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [posts]);

  const nextEvent = COMMUNITY_EVENTS[0];

  return (
    <div className="relative min-h-screen bg-[var(--z-bg)] text-[var(--z-ink)] lg:h-screen lg:overflow-hidden">
      {/* Subtle diagonal track-lane & crimson ambient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 65% 45% at 88% 0%, rgba(179,13,13,0.14), transparent 65%), radial-gradient(ellipse 45% 40% at 8% 18%, rgba(179,13,13,0.08), transparent 60%), repeating-linear-gradient(135deg, var(--z-stripe) 0px, var(--z-stripe) 1px, transparent 1px, transparent 32px)",
        }}
      />

      <Navbar />

      {/* Main Container: Left-aligned sidebar, balanced center feed, right context rail */}
      <main className="relative z-10 mx-auto max-w-[1440px] px-3.5 pt-[62px] pb-20 sm:px-6 md:pt-18 md:pb-12 lg:mt-14 lg:h-[calc(100vh-3.5rem)] lg:overflow-hidden lg:px-6 lg:pt-0 lg:pb-0">
        {/* Compact Mobile Hero Strip */}
        <div
          className="mb-3 rounded-xl border border-[var(--z-red-border)] border-l-4 border-l-[var(--z-red)] p-3 shadow-sm lg:hidden"
          style={{
            background:
              "linear-gradient(95deg, var(--z-red-soft) 0%, var(--z-surface) 55%)",
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[9.5px] font-bold tracking-[0.16em] text-[var(--z-red)] uppercase">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--z-red)]" />
                <span>ZOID Community</span>
              </div>
              <h1
                className="mt-0.5 text-xl leading-[1.02] tracking-[0.02em] text-[var(--z-ink)] uppercase"
                style={{ fontFamily: "Anton, Impact, sans-serif" }}
              >
                Together Stronger
              </h1>
            </div>
            <button
              type="button"
              onClick={focusComposer}
              className="zoid-underline-hover inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--z-red)] bg-[var(--z-red)] px-3 py-1 text-[10.5px] font-bold tracking-wide text-white uppercase shadow-sm transition-colors hover:bg-[var(--z-red-hover)] active:scale-95"
            >
              <PenLine size={11} />
              <span>Post</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:h-full lg:grid-cols-[225px_minmax(0,1fr)] xl:grid-cols-[225px_minmax(0,680px)_265px] lg:justify-between lg:gap-10">
          {/* LEFT SIDEBAR — Closer to left edge */}
          <AppSidebar
            activeItem={activeTab}
            onSelectCommunityTab={(tab) => setActiveTab(tab)}
            onCreatePost={focusComposer}
          />

          {/* CENTER FEED — Independently scrollable on desktop */}
          <section className="min-w-0 space-y-4 lg:h-full lg:overflow-y-auto no-scrollbar lg:py-6">
            {activeTag && (
              <div className="flex items-center justify-between rounded-xl border border-[#b30d0d]/40 bg-[#b30d0d]/10 px-4 py-2.5 text-xs">
                <span>
                  Filtering by topic:{" "}
                  <strong className="text-[var(--z-ink)]">{activeTag}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTag(null)}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--z-surface)] px-2.5 py-1 text-[11px] text-[var(--z-ink)] shadow-sm hover:text-[#b30d0d]"
                >
                  <X size={12} />
                  <span>Clear</span>
                </button>
              </div>
            )}

            {activeTab === "Home" && (
              <>
                <PostComposer
                  onCreatePost={handleCreatePost}
                  inputRef={composerInputRef}
                />

                {filteredPosts.length === 0 ? (
                  <div className="rounded-xl border border-[var(--z-border)] bg-[var(--z-surface)] p-8 text-center">
                    <p className="text-sm text-[var(--z-muted)]">
                      No posts match this filter yet.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTag(null);
                        setActiveTab("Home");
                      }}
                      className="mt-3 rounded-full bg-[#b30d0d] px-4 py-1.5 text-xs font-bold text-white uppercase"
                    >
                      Reset Feed
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4 pb-6">
                    {filteredPosts.map((post) => (
                      <CommunityPostCard
                        key={post.id}
                        post={post}
                        isLiked={likedIds.includes(post.id)}
                        isReposted={repostedIds.includes(post.id)}
                        isBookmarked={bookmarkedIds.includes(post.id)}
                        onToggleLike={(id) => toggleId(id, setLikedIds)}
                        onToggleRepost={(id) => toggleId(id, setRepostedIds)}
                        onToggleBookmark={(id) => toggleId(id, setBookmarkedIds)}
                        onAddComment={handleAddComment}
                        onDeletePost={handleDeletePost}
                        onTagClick={handleTagClick}
                      />
                    ))}
                  </div>
                )}
              </>
            )}

            {activeTab === "People" && (
              <div className="space-y-4 pb-6">
                <div className="rounded-xl border border-[var(--z-border)] bg-[var(--z-surface)] p-5 shadow-sm">
                  <h2
                    className="text-2xl tracking-wide text-[var(--z-ink)] uppercase"
                    style={{ fontFamily: "Anton, Impact, sans-serif" }}
                  >
                    Community Athletes
                  </h2>
                  <p className="mt-1 text-xs text-[var(--z-muted)]">
                    Follow athletes, sprinters, and storytellers across the ZOID community.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {TOP_MEMBERS.map((member) => {
                    const isFollowing = followingIds.includes(member.id);
                    return (
                      <div
                        key={member.id}
                        className="flex flex-col justify-between rounded-xl border border-[var(--z-border)] bg-[var(--z-surface)] p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#b30d0d]/50"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-3">
                              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#b30d0d] text-xs font-bold text-white">
                                {member.name
                                  .split(" ")
                                  .map((p) => p[0])
                                  .join("")}
                              </div>
                              <div>
                                <div className="flex items-center gap-1">
                                  <span className="text-sm font-semibold text-[var(--z-ink)]">
                                    {member.name}
                                  </span>
                                  {member.verified && (
                                    <BadgeCheck
                                      size={14}
                                      className="fill-[#b30d0d] text-white"
                                    />
                                  )}
                                </div>
                                <p className="text-xs text-[var(--z-muted)]">
                                  {member.handle} • {member.location}
                                </p>
                              </div>
                            </div>
                          </div>
                          <p className="mt-3 text-xs leading-relaxed text-[var(--z-muted)]">
                            {member.bio}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-[var(--z-border)] pt-3">
                          <span className="text-[11px] font-semibold text-[var(--z-muted)]">
                            {member.specialty}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              toggleId(member.id, setFollowingIds);
                              toast.success(
                                isFollowing
                                  ? `Unfollowed ${member.name}`
                                  : `Following ${member.name}`
                              );
                            }}
                            className={`zoid-underline-hover inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10.5px] font-bold transition-colors active:scale-95 ${
                              isFollowing
                                ? "border-[var(--z-border)] bg-[var(--z-surface-alt)] text-[var(--z-ink)]"
                                : "border-[var(--z-red)] bg-[var(--z-red)] text-white hover:bg-[var(--z-red-hover)]"
                            }`}
                          >
                            <UserPlus size={13} />
                            <span>{isFollowing ? "Following" : "Follow"}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === "Events" && (
              <div className="space-y-4 pb-6">
                <div className="rounded-xl border border-[var(--z-border)] bg-[var(--z-surface)] p-5 shadow-sm">
                  <h2
                    className="text-2xl tracking-wide text-[var(--z-ink)] uppercase"
                    style={{ fontFamily: "Anton, Impact, sans-serif" }}
                  >
                    Upcoming Community Sessions
                  </h2>
                  <p className="mt-1 text-xs text-[var(--z-muted)]">
                    Lagos track mornings, floodlit 7-a-side, and ZOID Court meetups.
                  </p>
                </div>

                {COMMUNITY_EVENTS.map((ev) => {
                  const joined = rsvpIds.includes(ev.id);
                  return (
                    <div
                      key={ev.id}
                      className="group overflow-hidden rounded-xl border border-[var(--z-border)] bg-[var(--z-surface)] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#b30d0d]/50"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr]">
                        <img
                          src={ev.image}
                          alt={ev.title}
                          loading="lazy"
                          className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:h-full"
                        />
                        <div className="p-4 sm:p-5">
                          <span className="inline-block rounded-full bg-[#b30d0d]/10 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#b30d0d] uppercase">
                            {ev.division}
                          </span>
                          <h3 className="mt-2 text-base font-bold text-[var(--z-ink)]">
                            {ev.title}
                          </h3>
                          <p className="mt-1 text-xs text-[var(--z-muted)]">
                            {ev.description}
                          </p>
                          <div className="mt-3 flex flex-wrap gap-3 text-xs text-[var(--z-muted)]">
                            <span className="inline-flex items-center gap-1">
                              <Calendar size={13} className="text-[#b30d0d]" />
                              {ev.date} • {ev.time}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin size={13} className="text-[#b30d0d]" />
                              {ev.location}
                            </span>
                          </div>
                          <div className="mt-4 flex items-center justify-between border-t border-[var(--z-border)] pt-3">
                            <span className="text-xs text-[var(--z-muted)]">
                              {Math.max(1, ev.spotsLeft - (joined ? 1 : 0))} spots remaining
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                toggleId(ev.id, setRsvpIds);
                                toast.success(
                                  joined
                                    ? `Cancelled RSVP for ${ev.title}`
                                    : `Spot reserved for ${ev.title}`
                                );
                              }}
                              className={`zoid-underline-hover rounded-full border px-3 py-1 text-[10.5px] font-bold uppercase transition-colors active:scale-95 ${
                                joined
                                  ? "border-[var(--z-border)] bg-[var(--z-surface-alt)] text-[var(--z-ink)]"
                                  : "border-[var(--z-red)] bg-[var(--z-red)] text-white hover:bg-[var(--z-red-hover)]"
                              }`}
                            >
                              {joined ? "RSVP Confirmed" : "Reserve Spot"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* RIGHT RAIL — Balanced editorial context on xl screens */}
          <aside className="hidden xl:flex xl:h-full xl:flex-col xl:gap-4 xl:overflow-y-auto no-scrollbar xl:py-6">
            {/* Trending Topics */}
            <div className="rounded-xl border border-[var(--z-border)] border-t-2 border-t-[var(--z-red)] bg-[var(--z-surface)] p-4 shadow-sm">
              <p className="text-[10px] font-bold tracking-[0.18em] text-[var(--z-red)] uppercase">
                Trending Topics
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {trendingTags.map(([tag, count]) => {
                  const isSelected = activeTag?.toLowerCase() === tag.toLowerCase();
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleTagClick(tag)}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        isSelected
                          ? "border-[var(--z-red)] bg-[var(--z-red)] text-white"
                          : "border-[var(--z-border)] bg-[var(--z-surface-alt)]/70 text-[var(--z-ink)] hover:border-[var(--z-red-border)] hover:text-[var(--z-red)]"
                      }`}
                    >
                      <span>{tag}</span>
                      <span className={isSelected ? "text-white/80" : "text-[var(--z-muted)]"}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Next Lagos Session */}
            {nextEvent && (
              <div className="overflow-hidden rounded-xl border border-[var(--z-border)] bg-[var(--z-surface)] shadow-sm">
                <div className="relative h-28 overflow-hidden">
                  <img
                    src={nextEvent.image}
                    alt={nextEvent.title}
                    className="h-full w-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
                  />
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-[var(--z-red)] px-2.5 py-0.5 text-[9px] font-bold tracking-wider text-white uppercase">
                    Next Session
                  </span>
                </div>
                <div className="p-3.5">
                  <h3 className="text-sm font-bold text-[var(--z-ink)]">
                    {nextEvent.title}
                  </h3>
                  <p className="mt-1 text-[11px] text-[var(--z-muted)]">
                    {nextEvent.date} • {nextEvent.location}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("Events")}
                    className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-[var(--z-red)] hover:underline"
                  >
                    <span>See all sessions</span>
                    <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}
