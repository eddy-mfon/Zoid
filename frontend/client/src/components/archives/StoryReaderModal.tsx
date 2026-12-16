import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Clock,
  Heart,
  MapPin,
  Send,
  Share2,
  Shirt,
  X,
} from "lucide-react";
import { toast } from "sonner";
import type { ArchiveStory } from "@/lib/archiveStories";

interface StoryReaderModalProps {
  story: ArchiveStory;
  stories: ArchiveStory[];
  isLiked: boolean;
  isBookmarked: boolean;
  onClose: () => void;
  onSelectStory: (story: ArchiveStory) => void;
  onToggleLike: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onAddComment: (storyId: string, author: string, text: string) => boolean;
}

export default function StoryReaderModal({
  story,
  stories,
  isLiked,
  isBookmarked,
  onClose,
  onSelectStory,
  onToggleLike,
  onToggleBookmark,
  onAddComment,
}: StoryReaderModalProps) {
  const scrollRef = useRef<HTMLElement | null>(null);
  const [readProgress, setReadProgress] = useState(0);
  const [commentAuthor, setCommentAuthor] = useState("");
  const [commentText, setCommentText] = useState("");

  const currentIndex = stories.findIndex((s) => s.id === story.id);
  const prevStory = currentIndex > 0 ? stories[currentIndex - 1] : null;
  const nextStory =
    currentIndex >= 0 && currentIndex < stories.length - 1
      ? stories[currentIndex + 1]
      : null;

  // Reset scroll and progress when switching stories
  useEffect(() => {
    setReadProgress(0);
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [story.id]);

  // Keyboard navigation: Escape closes, Left/Right switches story when not typing
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT";

      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (isTyping) return;

      if (e.key === "ArrowLeft" && prevStory) {
        onSelectStory(prevStory);
      } else if (e.key === "ArrowRight" && nextStory) {
        onSelectStory(nextStory);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, onSelectStory, prevStory, nextStory]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setReadProgress(100);
      return;
    }
    setReadProgress(Math.min(100, Math.round((el.scrollTop / maxScroll) * 100)));
  };

  const handleShare = async () => {
    const shareText = `"${story.pullQuote || story.title}" — ${story.author} on ZOID Archives`;
    try {
      await navigator.clipboard.writeText(`${shareText} (${window.location.href})`);
      toast.success("Story quote & link copied to clipboard");
    } catch {
      toast.success("Ready to share: " + story.title);
    }
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = onAddComment(story.id, commentAuthor, commentText);
    if (ok) {
      setCommentAuthor("");
      setCommentText("");
    }
  };

  const paragraphs = story.content.split(/\n\s*\n/).filter(Boolean);

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside
        ref={scrollRef}
        onScroll={handleScroll}
        className="cart-drawer"
        style={{
          width: "min(720px, 100%)",
          overflowY: "auto",
          maxHeight: "100vh",
          paddingTop: 0,
          position: "relative",
        }}
        onClick={(e) => e.stopPropagation()}
        aria-label={`Reading ${story.title}`}
      >
        {/* Sticky Reading Progress & Top Controls */}
        <div
          style={{
            position: "sticky",
            top: 0,
            zIndex: 10,
            background: "var(--bone)",
            margin: "0 -30px",
            padding: "0 30px",
            borderBottom: "1px solid #cbc5bd",
          }}
        >
          {/* Progress bar */}
          <div style={{ height: 3, background: "#d8d3cb", margin: "0 -30px 14px" }}>
            <div
              style={{
                height: "100%",
                width: `${readProgress}%`,
                background: "var(--pink)",
                transition: "width 0.15s ease-out",
              }}
            />
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              paddingBottom: 14,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span
                style={{
                  fontSize: 9,
                  letterSpacing: "0.18em",
                  color: "var(--pink)",
                  fontWeight: 700,
                }}
              >
                STORY {String(currentIndex + 1).padStart(2, "0")} /{" "}
                {String(stories.length).padStart(2, "0")}
              </span>
              <span style={{ color: "#aaa", fontSize: 10 }}>·</span>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  fontSize: 10,
                  color: "#666",
                }}
              >
                <Clock size={11} /> {story.readTime}
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <button
                type="button"
                disabled={!prevStory}
                onClick={() => prevStory && onSelectStory(prevStory)}
                style={{
                  width: 30,
                  height: 30,
                  border: "1px solid #cbc5bd",
                  display: "grid",
                  placeItems: "center",
                  opacity: prevStory ? 1 : 0.35,
                  cursor: prevStory ? "pointer" : "not-allowed",
                }}
                title="Previous story (Left Arrow)"
                aria-label="Previous story"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                disabled={!nextStory}
                onClick={() => nextStory && onSelectStory(nextStory)}
                style={{
                  width: 30,
                  height: 30,
                  border: "1px solid #cbc5bd",
                  display: "grid",
                  placeItems: "center",
                  opacity: nextStory ? 1 : 0.35,
                  cursor: nextStory ? "pointer" : "not-allowed",
                }}
                title="Next story (Right Arrow)"
                aria-label="Next story"
              >
                <ChevronRight size={16} />
              </button>
              <button
                type="button"
                onClick={onClose}
                style={{
                  width: 30,
                  height: 30,
                  display: "grid",
                  placeItems: "center",
                  marginLeft: 4,
                }}
                aria-label="Close reader"
              >
                <X size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* Title & Metadata */}
        <div style={{ paddingTop: 22 }}>
          <p
            className="eyebrow"
            style={{
              color: "#6d6964",
              marginBottom: 10,
              display: "flex",
              alignItems: "center",
              gap: 6,
              flexWrap: "wrap",
            }}
          >
            <MapPin size={11} style={{ color: "var(--pink)" }} />
            <span>{story.location}</span>
            <span>·</span>
            <span>{story.year}</span>
            <span>·</span>
            <span style={{ color: "var(--pink)" }}>{story.category}</span>
          </p>
          <h3
            style={{
              fontFamily: "Anton, Impact, sans-serif",
              fontWeight: 400,
              fontSize: "clamp(32px, 4.5vw, 46px)",
              lineHeight: 0.96,
              textTransform: "uppercase",
              margin: 0,
              color: "#111",
            }}
          >
            {story.title}
          </h3>
        </div>

        {/* Hero Image (when present) */}
        {story.image ? (
          <div style={{ position: "relative", marginTop: 20, overflow: "hidden", background: "#111", borderRadius: 10 }}>
            <img
              src={story.image}
              alt={story.title}
              style={{
                width: "100%",
                height: 340,
                objectFit: "cover",
                display: "block",
              }}
            />
            {story.kit && (
              <div
                style={{
                  position: "absolute",
                  bottom: 12,
                  left: 12,
                  right: 12,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  background: "rgba(11,11,11,0.84)",
                  backdropFilter: "blur(8px)",
                  color: "#f2f0eb",
                  padding: "8px 12px",
                  border: "1px solid rgba(255,255,255,0.16)",
                  borderRadius: 8,
                }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 10,
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                  }}
                >
                  <Shirt size={13} style={{ color: "var(--pink)" }} />
                  Featured Kit: <strong>{story.kit}</strong>
                </span>
                <span
                  style={{
                    fontSize: 9,
                    letterSpacing: "0.15em",
                    textTransform: "uppercase",
                    color: "var(--pink)",
                    fontWeight: 700,
                  }}
                >
                  ZOID ARCHIVE
                </span>
              </div>
            )}
          </div>
        ) : story.kit ? (
          <div
            style={{
              marginTop: 18,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              background: "#e7e3dc",
              color: "#111",
              padding: "10px 14px",
              borderRadius: 8,
              border: "1px solid #d2ccc2",
            }}
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontSize: 10,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
              }}
            >
              <Shirt size={13} style={{ color: "var(--pink)" }} />
              Featured Kit: <strong>{story.kit}</strong>
            </span>
          </div>
        ) : null}

        {/* Pull Quote */}
        {story.pullQuote && (
          <blockquote
            style={{
              margin: "24px 0 0",
              padding: "14px 18px",
              borderLeft: "3px solid var(--pink)",
              background: "#e7e3dc",
              color: "#181715",
              fontSize: 15,
              fontWeight: 600,
              lineHeight: 1.5,
              fontStyle: "italic",
            }}
          >
            “{story.pullQuote}”
          </blockquote>
        )}

        {/* Story Body */}
        <div style={{ padding: "22px 0 18px" }}>
          {paragraphs.map((para, idx) => (
            <p
              key={idx}
              style={{
                color: "#222",
                fontSize: 16,
                lineHeight: 1.85,
                margin: idx === paragraphs.length - 1 ? "0 0 18px" : "0 0 16px",
              }}
            >
              {para}
            </p>
          ))}
          <p style={{ color: "#666", fontSize: 12, fontWeight: 700, letterSpacing: "0.06em" }}>
            — Submitted by {story.author} ({story.location})
          </p>
        </div>

        {/* Interactive Action Bar: Like, Bookmark, Share */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            marginBottom: 28,
          }}
        >
          <button
            type="button"
            onClick={() => onToggleLike(story.id)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 16px",
              border: `1px solid ${isLiked ? "var(--pink)" : "#bdb7ae"}`,
              background: isLiked ? "rgba(179, 13, 13, 0.1)" : "#e9e5de",
              color: isLiked ? "var(--pink)" : "#333",
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            <Heart size={15} fill={isLiked ? "currentColor" : "none"} />
            {isLiked ? "Liked" : "Like"} · {story.likes}
          </button>

          <button
            type="button"
            onClick={() => onToggleBookmark(story.id)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 16px",
              border: `1px solid ${isBookmarked ? "#111" : "#bdb7ae"}`,
              background: isBookmarked ? "#111" : "#e9e5de",
              color: isBookmarked ? "#f2f0eb" : "#333",
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            <Bookmark size={15} fill={isBookmarked ? "currentColor" : "none"} />
            {isBookmarked ? "Saved" : "Save Story"}
          </button>

          <button
            type="button"
            onClick={handleShare}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 16px",
              border: "1px solid #bdb7ae",
              background: "#e9e5de",
              color: "#333",
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            <Share2 size={15} />
            Share
          </button>
        </div>

        {/* Comments */}
        <div style={{ borderTop: "1px solid #cbc5bd", paddingTop: 24 }}>
          <p
            style={{
              fontSize: 10,
              letterSpacing: "0.18em",
              color: "#666",
              marginBottom: 18,
              fontWeight: 700,
            }}
          >
            COMMUNITY RESPONSES ({story.comments.length})
          </p>

          {story.comments.length > 0 ? (
            <div style={{ display: "grid", gap: 12, marginBottom: 26 }}>
              {story.comments.map((c) => (
                <div
                  key={c.id}
                  style={{
                    padding: "14px 18px",
                    background: "#f8f6f2",
                    borderLeft: "3px solid var(--pink)",
                    borderTop: "1px solid #e0dbd2",
                    borderRight: "1px solid #e0dbd2",
                    borderBottom: "1px solid #e0dbd2",
                  }}
                >
                  <p style={{ margin: "0 0 6px", fontSize: 13, color: "#1c1b1a", lineHeight: 1.55 }}>
                    {c.text}
                  </p>
                  <small style={{ color: "#777", fontSize: 10 }}>
                    — {c.author} · {c.createdAt}
                  </small>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: "#777", fontSize: 13, marginBottom: 22 }}>
              No responses yet. Be the first to add your memory to this story.
            </p>
          )}

          {/* Add comment form */}
          <form onSubmit={handleSubmitComment} style={{ display: "grid", gap: 12 }}>
            <p
              style={{
                fontSize: 10,
                letterSpacing: "0.14em",
                color: "#555",
                margin: 0,
                fontWeight: 700,
              }}
            >
              LEAVE A RESPONSE
            </p>
            <input
              required
              value={commentAuthor}
              onChange={(e) => setCommentAuthor(e.target.value)}
              placeholder="Your name"
              style={{
                padding: "12px",
                border: "1px solid #c5bfb6",
                background: "#fff",
                color: "#111",
                fontSize: 13,
              }}
            />
            <textarea
              required
              rows={3}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add your response to this story…"
              style={{
                padding: "12px",
                border: "1px solid #c5bfb6",
                background: "#fff",
                color: "#111",
                fontSize: 13,
                resize: "vertical",
              }}
            />
            <button
              className="pink-button"
              type="submit"
              style={{ justifyContent: "center", minHeight: 44 }}
            >
              Post Response <Send size={14} />
            </button>
          </form>
        </div>

        {/* Bottom Prev / Next Story Navigation */}
        {(prevStory || nextStory) && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
              marginTop: 32,
              paddingTop: 20,
              borderTop: "1px solid #cbc5bd",
            }}
          >
            {prevStory ? (
              <button
                type="button"
                onClick={() => onSelectStory(prevStory)}
                style={{
                  textAlign: "left",
                  padding: "12px 14px",
                  border: "1px solid #cbc5bd",
                  background: "#e9e5de",
                }}
              >
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    fontSize: 9,
                    letterSpacing: "0.14em",
                    color: "var(--pink)",
                    fontWeight: 700,
                  }}
                >
                  <ChevronLeft size={12} /> PREVIOUS
                </span>
                <strong
                  style={{
                    display: "block",
                    marginTop: 4,
                    fontSize: 12,
                    color: "#111",
                    textTransform: "uppercase",
                  }}
                >
                  {prevStory.title}
                </strong>
              </button>
            ) : (
              <div />
            )}

            {nextStory ? (
              <button
                type="button"
                onClick={() => onSelectStory(nextStory)}
                style={{
                  textAlign: "right",
                  padding: "12px 14px",
                  border: "1px solid #cbc5bd",
                  background: "#e9e5de",
                }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    fontSize: 9,
                    letterSpacing: "0.14em",
                    color: "var(--pink)",
                    fontWeight: 700,
                  }}
                >
                  NEXT <ChevronRight size={12} />
                </span>
                <strong
                  style={{
                    display: "block",
                    marginTop: 4,
                    fontSize: 12,
                    color: "#111",
                    textTransform: "uppercase",
                  }}
                >
                  {nextStory.title}
                </strong>
              </button>
            ) : (
              <div />
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
