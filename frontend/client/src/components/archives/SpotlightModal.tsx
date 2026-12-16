import { useEffect } from "react";
import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";
import type { ArchiveStory } from "@/lib/archiveStories";

interface SpotlightModalProps {
  story: ArchiveStory;
  stories: ArchiveStory[];
  onClose: () => void;
  onSelectStory: (story: ArchiveStory) => void;
  onReadFull: (story: ArchiveStory) => void;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export default function SpotlightModal({
  story,
  stories,
  onClose,
  onSelectStory,
  onReadFull,
}: SpotlightModalProps) {
  const currentIndex = stories.findIndex((s) => s.id === story.id);
  const total = stories.length;
  const prevStory = currentIndex > 0 ? stories[currentIndex - 1] : null;
  const nextStory =
    currentIndex >= 0 && currentIndex < total - 1 ? stories[currentIndex + 1] : null;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && prevStory) onSelectStory(prevStory);
      if (e.key === "ArrowRight" && nextStory) onSelectStory(nextStory);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, onSelectStory, prevStory, nextStory]);

  const excerpt =
    story.pullQuote ||
    story.content.split("\n\n")[0]?.slice(0, 200) + "...";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={story.title}
    >
      <div
        className="relative w-full max-w-[500px] overflow-hidden rounded-2xl border border-white/15 bg-[#121212] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Hero Image */}
        <div className="relative h-64 sm:h-72 w-full bg-[#1a1a1a]">
          <img
            src={story.image || "/athletes/berlin-usain-bolt-of-jamaica-celebrates-winning-the-gold-medal-in-the-mens-100-metres-final.png"}
            alt={story.title}
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#121212] via-[#121212]/40 to-black/35"
          />

          {/* Top Bar inside Image: Category Pill + Close */}
          <div className="absolute top-4 right-4 left-4 flex items-center justify-between">
            <span className="rounded-full bg-[#b30d0d] px-3.5 py-1 text-[11px] font-bold tracking-wider text-white uppercase shadow-md">
              {story.category}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close spotlight"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/70 text-white transition-colors hover:border-[#b30d0d] hover:bg-[#b30d0d]"
            >
              <X size={16} />
            </button>
          </div>

          {/* Title overlaid at bottom of image */}
          <div className="absolute right-5 bottom-3 left-5">
            <h2
              className="text-2xl sm:text-3xl leading-tight tracking-wide text-white uppercase"
              style={{ fontFamily: "Anton, Impact, sans-serif" }}
            >
              {story.title}
            </h2>
          </div>
        </div>

        {/* Body */}
        <div className="px-5 pt-2 pb-5 sm:px-6 sm:pb-6">
          {/* Author & Year Meta */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#9a9994]">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#b30d0d]/25 text-[10px] font-bold text-white">
                {getInitials(story.author)}
              </span>
              <span className="font-medium text-[#f2f0eb]">
                By {story.author}
              </span>
            </div>
            <span className="text-white/25">|</span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={12} className="text-[#b30d0d]" />
              {story.year} • {story.location}
            </span>
          </div>

          {/* Excerpt */}
          <p className="mt-3.5 line-clamp-4 text-sm leading-relaxed text-[#c8c6c1]">
            {excerpt}
          </p>

          {/* Footer: Read Full Story + Pager */}
          <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={() => onReadFull(story)}
              className="inline-flex items-center gap-1 rounded-full bg-[#b30d0d] px-3.5 py-1.5 text-[10.5px] font-bold tracking-wider text-white uppercase shadow-md transition-colors hover:bg-[#c81010] active:scale-95"
            >
              <span>Read Full Story</span>
              <ChevronRight size={12} />
            </button>

            <div className="flex items-center gap-2 text-xs text-[#9a9994]">
              <button
                type="button"
                disabled={!prevStory}
                onClick={() => prevStory && onSelectStory(prevStory)}
                aria-label="Previous story"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:border-[#b30d0d] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronLeft size={14} />
              </button>
              <span className="min-w-[38px] text-center font-medium text-[#d4d2cd]">
                {currentIndex >= 0 ? currentIndex + 1 : 1}/{Math.max(1, total)}
              </span>
              <button
                type="button"
                disabled={!nextStory}
                onClick={() => nextStory && onSelectStory(nextStory)}
                aria-label="Next story"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:border-[#b30d0d] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
