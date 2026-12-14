import { useState, type FormEvent } from "react";
import {
  BadgeCheck,
  Bookmark,
  Heart,
  Link2,
  MessageCircle,
  MoreHorizontal,
  Repeat2,
  Send,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import type { CommunityPost } from "@/lib/communityData";

interface CommunityPostCardProps {
  post: CommunityPost;
  isLiked: boolean;
  isReposted: boolean;
  isBookmarked: boolean;
  onToggleLike: (id: string) => void;
  onToggleRepost: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onAddComment: (postId: string, text: string) => void;
  onDeletePost?: (id: string) => void;
  onTagClick: (tag: string) => void;
}

function formatCount(n: number): string {
  if (n >= 1000) {
    return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return String(n);
}

export default function CommunityPostCard({
  post,
  isLiked,
  isReposted,
  isBookmarked,
  onToggleLike,
  onToggleRepost,
  onToggleBookmark,
  onAddComment,
  onDeletePost,
  onTagClick,
}: CommunityPostCardProps) {
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [repostAnimating, setRepostAnimating] = useState(false);

  const handleRepostClick = () => {
    setRepostAnimating(true);
    onToggleRepost(post.id);
    setTimeout(() => setRepostAnimating(false), 500);
  };

  const handleReplySubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed) return;
    onAddComment(post.id, trimmed);
    setReplyText("");
  };

  const renderContent = (text: string) => {
    const parts = text.split(/(#[a-zA-Z0-9_]+)/g);
    return parts.map((part, idx) => {
      if (part.startsWith("#")) {
        return (
          <button
            key={idx}
            type="button"
            onClick={() => onTagClick(part)}
            className="font-semibold text-[#b30d0d] transition-colors hover:underline"
          >
            {part}
          </button>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  return (
    <article className="group rounded-xl border border-[var(--z-border)] bg-[var(--z-surface)] p-4 sm:p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#b30d0d]/45 hover:shadow-[0_12px_28px_-14px_rgba(179,13,13,0.25)]">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white transition-transform duration-300 group-hover:scale-105"
            style={{ backgroundColor: post.avatarColor || "#1c1c1c" }}
          >
            {post.avatarInitials}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold text-[var(--z-ink)]">
                {post.author}
              </span>
              {post.verified && (
                <BadgeCheck
                  size={15}
                  className="shrink-0 fill-[#b30d0d] text-white"
                  aria-label="Verified athlete"
                />
              )}
            </div>
            <p className="text-xs text-[var(--z-muted)]">
              {post.timeAgo} <span className="mx-1">•</span> {post.role}
            </p>
          </div>
        </div>

        {/* More Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Post options"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--z-muted)] transition-colors hover:bg-[var(--z-surface-alt)] hover:text-[var(--z-ink)]"
          >
            <MoreHorizontal size={17} />
          </button>

          {menuOpen && (
            <div className="absolute right-0 z-10 mt-1 w-44 rounded-lg border border-[var(--z-border)] bg-[var(--z-surface)] p-1.5 shadow-xl">
              <button
                type="button"
                onClick={() => {
                  onToggleBookmark(post.id);
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-[var(--z-ink)] hover:bg-[var(--z-surface-alt)]"
              >
                <Bookmark size={13} />
                <span>{isBookmarked ? "Remove bookmark" : "Save post"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(window.location.href);
                  toast.success("Link copied to clipboard");
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-[var(--z-ink)] hover:bg-[var(--z-surface-alt)]"
              >
                <Link2 size={13} />
                <span>Copy link</span>
              </button>
              {post.isUserCreated && onDeletePost && (
                <button
                  type="button"
                  onClick={() => {
                    onDeletePost(post.id);
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-[#b30d0d] hover:bg-[#b30d0d]/10"
                >
                  <Trash2 size={13} />
                  <span>Delete post</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Body */}
      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--z-ink)]">
        {renderContent(post.content)}
      </p>

      {/* Media */}
      {post.image && (
        <div className="mt-3.5 overflow-hidden rounded-xl border border-[var(--z-border)] bg-[var(--z-surface-alt)]">
          <img
            src={post.image}
            alt={`Post by ${post.author}`}
            loading="lazy"
            className="max-h-[360px] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        </div>
      )}

      {/* Action Bar */}
      <div className="mt-3.5 flex items-center justify-between border-t border-[var(--z-border)] pt-3">
        <div className="flex items-center gap-5 sm:gap-7">
          <button
            type="button"
            onClick={() => onToggleLike(post.id)}
            className={`flex items-center gap-1.5 text-xs font-medium transition-all active:scale-90 ${
              isLiked
                ? "text-[#b30d0d]"
                : "text-[var(--z-muted)] hover:text-[var(--z-ink)]"
            }`}
          >
            <Heart
              size={16}
              className={isLiked ? "fill-[#b30d0d] text-[#b30d0d]" : ""}
            />
            <span>{formatCount(post.likes + (isLiked ? 1 : 0))}</span>
          </button>

          <button
            type="button"
            onClick={() => setCommentsOpen((v) => !v)}
            className={`flex items-center gap-1.5 text-xs font-medium transition-all active:scale-90 ${
              commentsOpen
                ? "text-[var(--z-ink)]"
                : "text-[var(--z-muted)] hover:text-[var(--z-ink)]"
            }`}
          >
            <MessageCircle size={16} />
            <span>{formatCount(post.comments.length)}</span>
          </button>

          <button
            type="button"
            onClick={handleRepostClick}
            className={`flex items-center gap-1.5 text-xs font-medium transition-all active:scale-90 ${
              isReposted
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-[var(--z-muted)] hover:text-[var(--z-ink)]"
            }`}
          >
            <Repeat2
              size={16}
              className={`transition-transform duration-500 ${
                repostAnimating ? "rotate-360 scale-125" : ""
              }`}
            />
            <span>{formatCount(post.reposts + (isReposted ? 1 : 0))}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onToggleBookmark(post.id)}
          aria-label="Bookmark post"
          className={`transition-all active:scale-90 ${
            isBookmarked
              ? "text-[#b30d0d]"
              : "text-[var(--z-muted)] hover:text-[var(--z-ink)]"
          }`}
        >
          <Bookmark
            size={16}
            className={isBookmarked ? "fill-[#b30d0d] text-[#b30d0d]" : ""}
          />
        </button>
      </div>

      {/* Expandable Comments */}
      {commentsOpen && (
        <div className="mt-3.5 space-y-3 border-t border-[var(--z-border)] pt-3">
          {post.comments.length > 0 ? (
            <div className="space-y-2.5">
              {post.comments.map((comment) => (
                <div
                  key={comment.id}
                  className="rounded-lg border border-[var(--z-border)] bg-[var(--z-surface-alt)]/60 px-3 py-2.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--z-ink)]">
                      {comment.author}{" "}
                      <span className="font-normal text-[var(--z-muted)]">
                        • {comment.role}
                      </span>
                    </span>
                    <span className="text-[11px] text-[var(--z-muted)]">
                      {comment.createdAt}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--z-ink)]">
                    {comment.text}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[var(--z-muted)]">
              No replies yet. Start the conversation below.
            </p>
          )}

          <form onSubmit={handleReplySubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write a reply..."
              className="h-9 flex-1 rounded-full border border-[var(--z-border)] bg-[var(--z-surface-alt)] px-3.5 text-xs text-[var(--z-ink)] placeholder:text-[var(--z-muted)] focus:border-[#b30d0d] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!replyText.trim()}
              aria-label="Send reply"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#b30d0d] text-white transition-colors hover:bg-[#c81010] disabled:opacity-45"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
