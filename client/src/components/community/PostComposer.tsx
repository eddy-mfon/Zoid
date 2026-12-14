import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Image as ImageIcon, Smile, X } from "lucide-react";
import { COMMUNITY_IMAGE_PRESETS } from "@/lib/communityData";
import { useAuth } from "@/contexts/AuthContext";

interface PostComposerProps {
  onCreatePost: (payload: { content: string; image?: string }) => void;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

const QUICK_EMOJIS = ["💪", "🔥", "🏃", "⚽", "🏆", "🙌"];

export default function PostComposer({
  onCreatePost,
  inputRef,
}: PostComposerProps) {
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | undefined>(undefined);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const initials = user?.name
    ? user.name
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? "")
        .join("")
    : "ZD";

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setSelectedImage(reader.result);
        setShowImagePicker(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) return;
    onCreatePost({ content: trimmed, image: selectedImage });
    setContent("");
    setSelectedImage(undefined);
    setShowImagePicker(false);
    setShowEmojiPicker(false);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-[var(--z-border)] bg-[var(--z-surface)] p-3.5 sm:p-4 shadow-sm transition-colors focus-within:border-[#b30d0d]/50"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#b30d0d]/40 bg-[#b30d0d] text-xs font-bold text-white">
          {initials}
        </div>

        <input
          ref={inputRef}
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share something with the community..."
          className="h-10 min-w-0 flex-1 rounded-full border border-[var(--z-border)] bg-[var(--z-surface-alt)] px-4 text-sm text-[var(--z-ink)] placeholder:text-[var(--z-muted)] transition-colors focus:border-[#b30d0d] focus:outline-none"
        />

        <div className="flex items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={() => {
              setShowImagePicker((v) => !v);
              setShowEmojiPicker(false);
            }}
            title="Attach image"
            aria-label="Attach image"
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
              showImagePicker || selectedImage
                ? "bg-[#b30d0d]/15 text-[#b30d0d]"
                : "text-[var(--z-muted)] hover:bg-[var(--z-surface-alt)] hover:text-[var(--z-ink)]"
            }`}
          >
            <ImageIcon size={17} />
          </button>

          <button
            type="button"
            onClick={() => {
              setShowEmojiPicker((v) => !v);
              setShowImagePicker(false);
            }}
            title="Insert emoji"
            aria-label="Insert emoji"
            className={`hidden sm:flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
              showEmojiPicker
                ? "bg-[#b30d0d]/15 text-[#b30d0d]"
                : "text-[var(--z-muted)] hover:bg-[var(--z-surface-alt)] hover:text-[var(--z-ink)]"
            }`}
          >
            <Smile size={17} />
          </button>

          <button
            type="submit"
            disabled={!content.trim()}
            className="ml-1 rounded-full bg-[#b30d0d] px-4 sm:px-5 py-2 text-xs font-bold tracking-wider text-white uppercase transition-all duration-200 hover:bg-[#c81010] hover:shadow-[0_0_20px_rgba(179,13,13,0.35)] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Post
          </button>
        </div>
      </div>

      {showEmojiPicker && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[var(--z-border)] pt-2.5">
          <span className="mr-1 text-[11px] text-[var(--z-muted)]">Quick add:</span>
          {QUICK_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => setContent((prev) => `${prev}${prev ? " " : ""}${emoji}`)}
              className="rounded-md bg-[var(--z-surface-alt)] px-2 py-1 text-sm transition-transform hover:scale-110"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      {showImagePicker && (
        <div className="mt-3 border-t border-[var(--z-border)] pt-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--z-muted)]">
              Choose a ZOID cover or upload your own
            </span>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-full border border-[var(--z-border)] bg-[var(--z-surface-alt)] px-3 py-1 text-[11px] font-semibold text-[var(--z-ink)] transition-colors hover:border-[#b30d0d]"
            >
              Upload file
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {COMMUNITY_IMAGE_PRESETS.map((preset) => (
              <button
                key={preset.url}
                type="button"
                onClick={() => {
                  setSelectedImage(preset.url);
                  setShowImagePicker(false);
                }}
                className={`group relative overflow-hidden rounded-lg border transition-all ${
                  selectedImage === preset.url
                    ? "border-[#b30d0d] ring-1 ring-[#b30d0d]"
                    : "border-[var(--z-border)] hover:border-[#b30d0d]/50"
                }`}
              >
                <img
                  src={preset.url}
                  alt={preset.label}
                  className="h-14 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {selectedImage && (
        <div className="relative mt-3 overflow-hidden rounded-lg border border-[var(--z-border)]">
          <img
            src={selectedImage}
            alt="Post attachment preview"
            className="max-h-48 w-full object-cover"
          />
          <button
            type="button"
            onClick={() => setSelectedImage(undefined)}
            aria-label="Remove image"
            className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/75 text-white transition-colors hover:bg-[#b30d0d]"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </form>
  );
}
