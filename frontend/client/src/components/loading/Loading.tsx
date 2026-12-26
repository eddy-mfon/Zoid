import React from "react";
import "@/styles/loading.css";

/**
 * Full-screen or inline loader: the ZOID mark fills from the bottom up.
 * tone="red" (default) fills with accent red; tone="white" fills with white.
 */
export const ZoidLoader: React.FC<{
  full?: boolean;
  label?: string;
  tone?: "red" | "white";
}> = ({ full = false, label = "Loading", tone = "red" }) => (
  <div className={full ? "zl zl-full" : "zl"} role="status">
    <div
      className={tone === "white" ? "zl-mark zl-mark-white" : "zl-mark"}
      aria-hidden="true"
    />
    <span className="zl-sr">{label}</span>
  </div>
);

/** White-fill variant of ZoidLoader. */
export const ZoidLoaderWhite: React.FC<{ full?: boolean; label?: string }> = ({
  full = false,
  label = "Loading",
}) => <ZoidLoader full={full} label={label} tone="white" />;

const Bar: React.FC<{ w: string; h?: number }> = ({ w, h = 12 }) => (
  <i className="sk" style={{ width: w, height: h }} />
);

const Status: React.FC<{ className: string; label: string; children: React.ReactNode }> = ({
  className,
  label,
  children,
}) => (
  <div className={`${className} sk-wrap`} role="status" aria-busy="true">
    <span className="zl-sr">{label}</span>
    {children}
  </div>
);

export type NoteVariant = "text" | "link" | "image";

/** One note card: header, body, optional attachment, actions. */
export const NoteSkeleton: React.FC<{ variant?: NoteVariant }> = ({
  variant = "text",
}) => (
  <div className="card sk-card" aria-hidden="true">
    <div className="who">
      <i className="sk sk-dot" />
      <Bar w="84px" h={11} />
    </div>

    <div className="sk-body">
      {variant === "image" ? (
        <>
          <Bar w="96%" />
          <Bar w="92%" />
        </>
      ) : (
        <Bar w={variant === "link" ? "86%" : "76%"} />
      )}
    </div>

    {variant === "link" && (
      <div className="sk-embed">
        <div>
          <Bar w="78px" h={10} />
          <Bar w="70%" h={11} />
        </div>
        <i className="sk sk-thumb" />
      </div>
    )}

    {variant === "image" && <i className="sk sk-photo" />}

    <div className="sk-actions">
      {/* like + count, comment + count, share */}
      {[true, true, false].map((hasCount, i) => (
        <span key={i}>
          <i className="sk sk-icon" />
          {hasCount && <Bar w="9px" h={10} />}
        </span>
      ))}
    </div>
  </div>
);

const FEED: NoteVariant[] = ["text", "link", "image", "link", "image", "text"];

/** Mirrors the .grid note feed. */
export const FeedSkeleton: React.FC = () => (
  <Status className="grid" label="Loading notes">
    {FEED.map((variant, i) => (
      <NoteSkeleton variant={variant} key={i} />
    ))}
  </Status>
);

/** Mirrors the .alist archive list. */
export const ArchiveListSkeleton: React.FC<{ rows?: number }> = ({ rows = 4 }) => (
  <Status className="alist" label="Loading archives">
    {Array.from({ length: rows }, (_, i) => (
      <div className="it sk-card" key={i} aria-hidden="true">
        <Bar w="22%" h={10} />
        <Bar w={i % 2 ? "64%" : "82%"} h={24} />
        <Bar w="94%" />
        <Bar w="58%" />
      </div>
    ))}
  </Status>
);

/**
 * Mirrors StoryCard (.card.story): cover, author row, serif title +
 * subtitle, read-time meta, and the like/comment/share actions.
 */
export const StorySkeleton: React.FC = () => (
  <div className="card story sk-card" aria-hidden="true">
    <i className="sk sk-cover" />
    <div className="who">
      <i className="sk sk-dot" />
      <Bar w="38%" h={11} />
    </div>
    <Bar w="82%" h={18} />
    <Bar w="64%" h={14} />
    <div className="sk-meta">
      <Bar w="46%" h={10} />
    </div>
    <div className="sk-actions">
      {[true, true, false].map((hasCount, i) => (
        <span key={i}>
          <i className="sk sk-icon" />
          {hasCount && <Bar w="9px" h={10} />}
        </span>
      ))}
    </div>
  </div>
);

const STORY_FEED = ["story", "story", "story", "story", "story", "story"] as const;

/** Mirrors the .grid of StoryCards used on Landing / Archives. */
export const StoryGridSkeleton: React.FC = () => (
  <Status className="grid" label="Loading stories">
    {STORY_FEED.map((_, i) => (
      <StorySkeleton key={i} />
    ))}
  </Status>
);

/** One reply row, mirroring .rp (avatar + author, text, actions). */
const ReplySkeleton: React.FC = () => (
  <div className="rp" aria-hidden="true">
    <div className="who">
      <i className="sk sk-dot" />
      <Bar w="30%" h={11} />
    </div>
    <Bar w="88%" />
    <Bar w="52%" />
    <div className="sk-actions">
      <span>
        <i className="sk sk-icon" />
        <Bar w="9px" h={10} />
      </span>
      <span>
        <i className="sk sk-icon" />
        <Bar w="34px" h={10} />
      </span>
    </div>
  </div>
);

/** Reply input bar, mirroring .rin (pill input + Reply button). */
const ReplyInputSkeleton: React.FC = () => (
  <div className="rin" aria-hidden="true">
    <i className="sk sk-rin" />
    <i className="sk sk-rin-btn" />
  </div>
);

/**
 * Mirrors StoryView (.art): back row, serif title + subtitle, author
 * row, body paragraphs, actions, stats, reply box, and replies.
 */
export const StoryDetailSkeleton: React.FC = () => (
  <Status className="art" label="Loading story">
    <div className="hd" style={{ paddingTop: 0 }} aria-hidden="true">
      <i className="sk sk-back" />
    </div>
    <Bar w="92%" h={34} />
    <Bar w="68%" h={34} />
    <Bar w="54%" h={18} />
    <div className="sk-author" aria-hidden="true">
      <i className="sk sk-author-av" />
      <div>
        <Bar w="118px" h={12} />
        <Bar w="86px" h={10} />
      </div>
    </div>
    <div className="sk-body-copy" aria-hidden="true">
      <Bar w="100%" h={16} />
      <Bar w="97%" h={16} />
      <Bar w="88%" h={16} />
      <Bar w="100%" h={16} />
      <Bar w="74%" h={16} />
    </div>
    <div className="sk-actions" aria-hidden="true">
      {[true, true, false].map((hasCount, i) => (
        <span key={i}>
          <i className="sk sk-icon" />
          {hasCount && <Bar w="9px" h={10} />}
        </span>
      ))}
    </div>
    <div className="stat" aria-hidden="true">
      <Bar w="150px" h={11} />
    </div>
    <ReplyInputSkeleton />
    <ReplySkeleton />
    <ReplySkeleton />
  </Status>
);

/**
 * Mirrors NoteView (.main.col): header, author row, post text, media,
 * actions, stats, reply box, and replies.
 */
export const NoteDetailSkeleton: React.FC = () => (
  <Status className="main col" label="Loading post">
    <div className="hd" aria-hidden="true">
      <i className="sk sk-back" />
      <Bar w="52px" h={14} />
    </div>
    <div className="sk-author" aria-hidden="true">
      <i className="sk sk-author-av" />
      <div>
        <Bar w="118px" h={12} />
        <Bar w="34px" h={10} />
      </div>
    </div>
    <Bar w="92%" h={16} />
    <Bar w="66%" h={16} />
    <i className="sk sk-note-photo" aria-hidden="true" />
    <div className="sk-actions" aria-hidden="true">
      {[true, true, false].map((hasCount, i) => (
        <span key={i}>
          <i className="sk sk-icon" />
          {hasCount && <Bar w="9px" h={10} />}
        </span>
      ))}
    </div>
    <div className="stat" aria-hidden="true">
      <Bar w="150px" h={11} />
      <Bar w="104px" h={11} />
    </div>
    <ReplyInputSkeleton />
    <ReplySkeleton />
    <ReplySkeleton />
  </Status>
);

/**
 * Mirrors ProfileView (.main.col): banner, overlapping avatar, name /
 * tag line, bio, stats, tabs, then the active tab's cards.
 */
export const ProfileSkeleton: React.FC<{ tab?: "notes" | "archives" }> = ({
  tab = "notes",
}) => (
  <Status className="main col" label="Loading profile">
    <i className="sk sk-ban" aria-hidden="true" />
    <i className="sk sk-pav" aria-hidden="true" />
    <div className="pinfo" aria-hidden="true">
      <div className="row">
        <div style={{ flex: 1 }}>
          <Bar w="44%" h={20} />
          <Bar w="58%" h={12} />
        </div>
        <i className="sk sk-pill-btn" />
      </div>
      <Bar w="86%" />
      <Bar w="62%" />
      <div className="pst">
        <Bar w="74px" h={12} />
        <Bar w="64px" h={12} />
      </div>
    </div>
    <div className="ptabs" aria-hidden="true">
      <span className={tab === "notes" ? "sk-tab on" : "sk-tab"}>
        <Bar w="44px" h={12} />
      </span>
      <span className={tab === "archives" ? "sk-tab on" : "sk-tab"}>
        <Bar w="58px" h={12} />
      </span>
    </div>
    {tab === "notes" ? (
      <>
        <NoteSkeleton variant="text" />
        <NoteSkeleton variant="link" />
      </>
    ) : (
      <>
        <StorySkeleton />
        <StorySkeleton />
      </>
    )}
  </Status>
);
