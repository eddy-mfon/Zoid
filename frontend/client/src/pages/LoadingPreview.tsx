import React, { useState } from "react";
import {
  ArchiveListSkeleton,
  FeedSkeleton,
  NoteDetailSkeleton,
  NoteSkeleton,
  ProfileSkeleton,
  StoryDetailSkeleton,
  StoryGridSkeleton,
  StorySkeleton,
  ZoidLoader,
  ZoidLoaderWhite,
} from "@/components/loading/Loading";

/**
 * Dev-only preview for the loading states. Visit /loading-preview.
 * Buttons toggle each state on/off so you can see the entry animation.
 */
const Section: React.FC<{
  title: string;
  hint: string;
  children: React.ReactNode;
}> = ({ title, hint, children }) => (
  <section style={{ padding: "28px 35px 0" }}>
    <h2
      style={{
        font: "600 22px/1.2 var(--serif)",
        margin: "0 0 4px",
        color: "var(--text)",
      }}
    >
      {title}
    </h2>
    <p style={{ margin: "0 0 16px", color: "var(--mute)", fontSize: 13 }}>
      {hint}
    </p>
    {children}
  </section>
);

export default function LoadingPreview() {
  const [showLoader, setShowLoader] = useState(true);
  const [showWhiteLoader, setShowWhiteLoader] = useState(true);
  const [showFull, setShowFull] = useState(false);
  const [showFullWhite, setShowFullWhite] = useState(false);
  const [showFeed, setShowFeed] = useState(true);
  const [showNotes, setShowNotes] = useState(true);
  const [showStories, setShowStories] = useState(true);
  const [showStoryDetail, setShowStoryDetail] = useState(true);
  const [showNoteDetail, setShowNoteDetail] = useState(true);
  const [showProfile, setShowProfile] = useState(true);
  const [showArchive, setShowArchive] = useState(true);

  return (
    <main style={{ paddingBottom: 90 }}>
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "16px 35px",
          borderBottom: "1px solid var(--line)",
        }}
      >
        <span className="logo">
          <span className="logo-mark">
            <img src="/favicon.svg" alt="" />
          </span>
          Zoid Archives
        </span>
        <span style={{ color: "var(--mute)", fontSize: 13 }}>
          /loading-preview — dev only
        </span>
      </header>

      <Section
        title="ZoidLoader"
        hint="Inline spinner. The ZOID mark fills with accent red, then fades."
      >
        <div
          style={{
            display: "flex",
            gap: 12,
            alignItems: "center",
            marginBottom: 16,
            flexWrap: "wrap",
          }}
        >
          <button className="btn" onClick={() => setShowLoader((v) => !v)}>
            {showLoader ? "Hide" : "Show"} inline loader
          </button>
          <button className="btn grey" onClick={() => setShowFull(true)}>
            Show full-screen loader
          </button>
        </div>
        {showLoader ? (
          <ZoidLoader />
        ) : (
          <p style={{ color: "var(--mute)", padding: "32px 0" }}>
            Loader hidden — click “Show inline loader” to replay.
          </p>
        )}
      </Section>

      <Section
        title="ZoidLoaderWhite"
        hint="Same inline spinner, but the ZOID mark fills with white instead of accent red."
      >
        <div
          style={{
            display: "flex",
            gap: 12,
            alignItems: "center",
            marginBottom: 16,
            flexWrap: "wrap",
          }}
        >
          <button className="btn" onClick={() => setShowWhiteLoader((v) => !v)}>
            {showWhiteLoader ? "Hide" : "Show"} white inline loader
          </button>
          <button className="btn grey" onClick={() => setShowFullWhite(true)}>
            Show full-screen white loader
          </button>
        </div>
        {showWhiteLoader ? (
          <ZoidLoaderWhite />
        ) : (
          <p style={{ color: "var(--mute)", padding: "32px 0" }}>
            White loader hidden — click “Show white inline loader” to replay.
          </p>
        )}
      </Section>

      <Section
        title="FeedSkeleton"
        hint="Mirrors the .grid note feed with mixed text / link / image note cards. Waits 150ms before fading in."
      >
        <div style={{ marginBottom: 16 }}>
          <button className="btn" onClick={() => setShowFeed((v) => !v)}>
            {showFeed ? "Hide" : "Show"} feed skeleton
          </button>
        </div>
        {showFeed ? (
          <div style={{ margin: "0 -35px" }}>
            <FeedSkeleton />
          </div>
        ) : (
          <p style={{ color: "var(--mute)" }}>
            Feed skeleton hidden — click “Show feed skeleton” to replay.
          </p>
        )}
      </Section>

      <Section
        title="NoteSkeleton"
        hint="Single note cards up close: text, link (embed + thumbnail), and image (photo) variants."
      >
        <div style={{ marginBottom: 16 }}>
          <button className="btn" onClick={() => setShowNotes((v) => !v)}>
            {showNotes ? "Hide" : "Show"} note skeletons
          </button>
        </div>
        {showNotes ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: 12,
              alignItems: "start",
            }}
          >
            <div>
              <p
                style={{
                  margin: "0 0 8px",
                  color: "var(--mute)",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                variant="text"
              </p>
              <NoteSkeleton variant="text" />
            </div>
            <div>
              <p
                style={{
                  margin: "0 0 8px",
                  color: "var(--mute)",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                variant="link"
              </p>
              <NoteSkeleton variant="link" />
            </div>
            <div>
              <p
                style={{
                  margin: "0 0 8px",
                  color: "var(--mute)",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                variant="image"
              </p>
              <NoteSkeleton variant="image" />
            </div>
          </div>
        ) : (
          <p style={{ color: "var(--mute)" }}>
            Note skeletons hidden — click “Show note skeletons” to replay.
          </p>
        )}
      </Section>

      <Section
        title="ArchiveListSkeleton"
        hint="Mirrors the .alist archive list."
      >
        <div style={{ marginBottom: 16 }}>
          <button className="btn" onClick={() => setShowArchive((v) => !v)}>
            {showArchive ? "Hide" : "Show"} archive skeleton
          </button>
        </div>
        {showArchive ? (
          <ArchiveListSkeleton rows={4} />
        ) : (
          <p style={{ color: "var(--mute)" }}>
            Archive skeleton hidden — click “Show archive skeleton” to replay.
          </p>
        )}
      </Section>

      <Section
        title="StorySkeleton / StoryGridSkeleton"
        hint="Mirrors StoryCard (.card.story): 150px cover, author row, serif title + subtitle, read-time meta, actions. Used on Landing Archives + Archives view."
      >
        <div style={{ marginBottom: 16 }}>
          <button className="btn" onClick={() => setShowStories((v) => !v)}>
            {showStories ? "Hide" : "Show"} story skeletons
          </button>
        </div>
        {showStories ? (
          <>
            <div style={{ maxWidth: 340, marginBottom: 24 }}>
              <StorySkeleton />
            </div>
            <div style={{ margin: "0 -35px" }}>
              <StoryGridSkeleton />
            </div>
          </>
        ) : (
          <p style={{ color: "var(--mute)" }}>
            Story skeletons hidden — click “Show story skeletons” to replay.
          </p>
        )}
      </Section>

      <Section
        title="StoryDetailSkeleton"
        hint="Mirrors StoryView (.art): serif title/subtitle, author row, body copy, actions, stats, reply box + replies."
      >
        <div style={{ marginBottom: 16 }}>
          <button className="btn" onClick={() => setShowStoryDetail((v) => !v)}>
            {showStoryDetail ? "Hide" : "Show"} story detail skeleton
          </button>
        </div>
        {showStoryDetail ? (
          <StoryDetailSkeleton />
        ) : (
          <p style={{ color: "var(--mute)" }}>
            Story detail skeleton hidden — click “Show story detail skeleton” to
            replay.
          </p>
        )}
      </Section>

      <Section
        title="NoteDetailSkeleton"
        hint="Mirrors NoteView (.main.col): author row, post text, 280px media, actions, stats, reply box + replies."
      >
        <div style={{ marginBottom: 16 }}>
          <button className="btn" onClick={() => setShowNoteDetail((v) => !v)}>
            {showNoteDetail ? "Hide" : "Show"} note detail skeleton
          </button>
        </div>
        {showNoteDetail ? (
          <div style={{ maxWidth: 520, margin: "0 auto" }}>
            <NoteDetailSkeleton />
          </div>
        ) : (
          <p style={{ color: "var(--mute)" }}>
            Note detail skeleton hidden — click “Show note detail skeleton” to
            replay.
          </p>
        )}
      </Section>

      <Section
        title="ProfileSkeleton"
        hint="Mirrors ProfileView (.main.col): banner, avatar, name/tag, bio, stats, tabs, then Notes or Archives cards."
      >
        <div style={{ marginBottom: 16 }}>
          <button className="btn" onClick={() => setShowProfile((v) => !v)}>
            {showProfile ? "Hide" : "Show"} profile skeletons
          </button>
        </div>
        {showProfile ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: 24,
              alignItems: "start",
            }}
          >
            <div>
              <p
                style={{
                  margin: "0 0 8px",
                  color: "var(--mute)",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                tab="notes"
              </p>
              <ProfileSkeleton tab="notes" />
            </div>
            <div>
              <p
                style={{
                  margin: "0 0 8px",
                  color: "var(--mute)",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                tab="archives"
              </p>
              <ProfileSkeleton tab="archives" />
            </div>
          </div>
        ) : (
          <p style={{ color: "var(--mute)" }}>
            Profile skeletons hidden — click “Show profile skeletons” to replay.
          </p>
        )}
      </Section>

      {showFull && (
        <>
          <ZoidLoader full />
          <button
            className="btn white"
            onClick={() => setShowFull(false)}
            style={{
              position: "fixed",
              bottom: 24,
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 40,
            }}
          >
            Dismiss full-screen loader
          </button>
        </>
      )}

      {showFullWhite && (
        <>
          <ZoidLoaderWhite full />
          <button
            className="btn white"
            onClick={() => setShowFullWhite(false)}
            style={{
              position: "fixed",
              bottom: 24,
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 40,
            }}
          >
            Dismiss full-screen white loader
          </button>
        </>
      )}
    </main>
  );
}
