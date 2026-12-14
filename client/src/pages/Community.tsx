import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import {
  ArrowRight,
  BadgeCheck,
  Calendar,
  Compass,
  Home,
  MapPin,
  PenLine,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import PostComposer from "@/components/community/PostComposer";
import CommunityPostCard from "@/components/community/CommunityPostCard";
import {
  COMMUNITY_EVENTS,
  INITIAL_POSTS,
  TOP_MEMBERS,
  type CommunityPost,
} from "@/lib/communityData";
import { useAuth } from "@/contexts/AuthContext";

type CommunityTab = "Home" | "Explore" | "People" | "Events";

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

const SIDEBAR_NAV: { id: CommunityTab; label: string; icon: typeof Home }[] = [
  { id: "Home", label: "Home", icon: Home },
  { id: "Explore", label: "Explore", icon: Compass },
  { id: "People", label: "People", icon: Users },
  { id: "Events", label: "Events", icon: Calendar },
];

export default function Community() {
  const { user, isLoggedIn } = useAuth();
  const [, setLocation] = useLocation();
  const composerInputRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<CommunityTab>("Home");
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
    if (activeTab !== "Home" && activeTab !== "Explore") {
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
    if (activeTab === "Explore") {
      list = [...list].sort((a, b) => b.likes - a.likes);
    }
    if (activeTag) {
      const normalized = activeTag.toLowerCase();
      list = list.filter(
        (p) =>
          p.hashtags.some((h) => h.toLowerCase() === normalized) ||
          p.content.toLowerCase().includes(normalized)
      );
    }
    return list;
  }, [posts, activeTab, activeTag]);

  const handleTagClick = (tag: string) => {
    setActiveTag((prev) => (prev === tag ? null : tag));
    if (activeTab === "People" || activeTab === "Events") {
      setActiveTab("Home");
    }
  };

  return (
    <div className="relative min-h-screen bg-[var(--z-bg)] text-[var(--z-ink)] lg:h-screen lg:overflow-hidden">
      {/* Subtle diagonal track-lane & crimson ambient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 65% 45% at 88% 0%, rgba(179,13,13,0.09), transparent 65%), radial-gradient(ellipse 40% 35% at 10% 10%, rgba(179,13,13,0.05), transparent 60%), repeating-linear-gradient(135deg, var(--z-stripe) 0px, var(--z-stripe) 1px, transparent 1px, transparent 32px)",
        }}
      />

      <Navbar />

      {/* Main Container: Chill 2-column centered layout on desktop, fixed left sidebar */}
      <main className="relative z-10 mx-auto max-w-[1180px] px-4 pt-20 pb-24 sm:px-6 md:pb-12 lg:mt-16 lg:h-[calc(100vh-4rem)] lg:overflow-hidden lg:px-8 lg:pt-0 lg:pb-0">
        {/* Mobile Hero Section */}
        <div className="mb-5 rounded-2xl border border-[var(--z-border)] bg-[var(--z-surface)] p-5 shadow-sm lg:hidden">
          <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-[#b30d0d] uppercase">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#b30d0d]" />
            <span>The ZOID Community</span>
          </div>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1
                className="text-3xl sm:text-4xl leading-[0.95] tracking-tight text-[var(--z-ink)] uppercase"
                style={{ fontFamily: "Anton, Impact, sans-serif" }}
              >
                Together Stronger
              </h1>
              <p className="mt-1.5 text-xs text-[var(--z-muted)]">
                Connect, share, and be part of a community that lives and breathes athletics.
              </p>
            </div>
            <button
              type="button"
              onClick={focusComposer}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#b30d0d] px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase shadow-md shadow-[#b30d0d]/25 transition-all hover:bg-[#c81010] active:scale-[0.97]"
            >
              <PenLine size={14} />
              <span>Create Post</span>
            </button>
          </div>
        </div>

        {/* Mobile Tab Strip */}
        <div className="mb-4 flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar lg:hidden">
          {SIDEBAR_NAV.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? "border-[#b30d0d] bg-[#b30d0d] text-white"
                    : "border-[var(--z-border)] bg-[var(--z-surface)] text-[var(--z-muted)] hover:border-[#b30d0d]/50 hover:text-[var(--z-ink)]"
                }`}
              >
                <Icon size={13} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:h-full lg:grid-cols-[265px_minmax(0,1fr)] lg:gap-10">
          {/* LEFT SIDEBAR — Fixed on desktop */}
          <aside className="hidden lg:flex lg:h-full lg:flex-col lg:justify-between lg:overflow-y-auto no-scrollbar lg:py-7">
            <div className="space-y-5">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-[#b30d0d] uppercase">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#b30d0d]" />
                  <span>The ZOID Community</span>
                </div>
                <h1
                  className="mt-2 text-4xl leading-[0.94] tracking-tight text-[var(--z-ink)] uppercase xl:text-[44px]"
                  style={{ fontFamily: "Anton, Impact, sans-serif" }}
                >
                  Together
                  <br />
                  Stronger
                </h1>
                <p className="mt-2.5 text-xs leading-relaxed text-[var(--z-muted)]">
                  Connect, share, and be part of a community that lives and
                  breathes athletics.
                </p>

                <button
                  type="button"
                  onClick={focusComposer}
                  className="group mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#b30d0d] px-4 py-2.5 text-xs font-bold tracking-wider text-white uppercase shadow-md shadow-[#b30d0d]/25 transition-all duration-200 hover:bg-[#c81010] hover:shadow-[0_0_24px_rgba(179,13,13,0.35)] active:scale-[0.98]"
                >
                  <PenLine size={14} className="transition-transform group-hover:-rotate-6" />
                  <span>Create Post</span>
                </button>
              </div>

              {/* Vertical Navigation */}
              <nav className="space-y-1 border-t border-[var(--z-border)] pt-4" aria-label="Community sections">
                {SIDEBAR_NAV.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                        active
                          ? "bg-[#b30d0d] text-white shadow-sm"
                          : "text-[var(--z-muted)] hover:translate-x-1 hover:bg-[var(--z-surface-alt)] hover:text-[var(--z-ink)]"
                      }`}
                    >
                      <Icon
                        size={17}
                        className={
                          active
                            ? "text-white"
                            : "text-[var(--z-muted)] transition-colors group-hover:text-[var(--z-ink)]"
                        }
                      />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Join the Movement Promo Card */}
              <div className="group relative overflow-hidden rounded-xl border border-white/10 bg-[#141414] p-4 text-white shadow-md transition-colors hover:border-[#b30d0d]/50">
                <img
                  src="/athletes/berlin-usain-bolt-of-jamaica-celebrates-winning-the-gold-medal-in-the-mens-100-metres-final.png"
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full object-cover opacity-35 transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#090909] via-[#090909]/80 to-[#b30d0d]/25"
                />
                <div className="relative z-10">
                  <h2
                    className="text-lg tracking-wide text-white uppercase"
                    style={{ fontFamily: "Anton, Impact, sans-serif" }}
                  >
                    {isLoggedIn ? `Welcome, ${user?.name?.split(" ")[0]}` : "Join the Movement"}
                  </h2>
                  <p className="mt-1 text-xs text-[#d4d2cd]">
                    {isLoggedIn
                      ? "Your ZOID community pass is active."
                      : "Be part of something bigger."}
                  </p>
                  {!isLoggedIn ? (
                    <button
                      type="button"
                      onClick={() => setLocation("/auth?mode=signup")}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#b30d0d] px-4 py-1.5 text-[11px] font-bold tracking-wider text-white uppercase transition-all hover:bg-[#c81010] hover:shadow-[0_0_16px_rgba(179,13,13,0.4)]"
                    >
                      <span>Create Account</span>
                      <ArrowRight size={12} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveTab("Events")}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-[11px] font-bold tracking-wider text-white uppercase transition-colors hover:border-[#b30d0d]"
                    >
                      <span>View Events</span>
                      <ArrowRight size={12} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </aside>

          {/* CENTER FEED — Independently scrollable on desktop */}
          <section className="min-w-0 space-y-4 lg:h-full lg:overflow-y-auto no-scrollbar lg:py-7">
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

            {(activeTab === "Home" || activeTab === "Explore") && (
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
                            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all active:scale-95 ${
                              isFollowing
                                ? "border border-[var(--z-border)] bg-[var(--z-surface-alt)] text-[var(--z-ink)]"
                                : "bg-[#b30d0d] text-white hover:bg-[#c81010]"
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
                              className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase transition-all active:scale-95 ${
                                joined
                                  ? "border border-[var(--z-border)] bg-[var(--z-surface-alt)] text-[var(--z-ink)]"
                                  : "bg-[#b30d0d] text-white hover:bg-[#c81010]"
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
        </div>
      </main>
    </div>
  );
}
