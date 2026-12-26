import React, { useRef } from "react";
import { useZoid } from "@/contexts/ZoidPrototypeContext";
import {
  countReplies,
  COVERS,
  DEF,
  NoteItem,
  SPORTS,
  StoryItem,
} from "@/lib/zoidData";
import { Hero } from "@/components/prototype/Hero";
import { Icon } from "@/components/prototype/Icon";
import { EmptyState } from "@/components/prototype/EmptyState";
import { Spinner } from "@/components/prototype/LoadingState";
import {
  FeedSkeleton,
  NoteDetailSkeleton,
  ProfileSkeleton,
  StoryDetailSkeleton,
  StoryGridSkeleton,
} from "@/components/loading/Loading";
import {
  Acts,
  Av,
  Composer,
  Footer,
  Logo,
  Media,
  MobileTop,
  NoteCard,
  pickImageFile,
  Pills,
  Replies,
  ReplyInput,
  Sidebar,
  StoryCard,
  TabBar,
} from "@/components/prototype/Shared";

export const LandingTop: React.FC = () => {
  const { auth, go } = useZoid();

  return (
    <div className="top">
      <Logo onClick={() => go("communities")} />
      <nav>
        <span onClick={() => auth("in")}>Sign in</span>
        <button className="btn" onClick={() => auth("up")}>
          Tell your story
        </button>
      </nav>
    </div>
  );
};

export const LandingView: React.FC = () => {
  const { notes, stories, archiveCat, setArchiveCat, communityCat, setCommunityCat, guestView, show, setShow, auth, loadingMore, pulseLoadingMore, loadingContent } = useZoid();

  if (guestView === "archives") {
    return (
      <>
        <LandingTop />
        <ArchivesView />
        <Footer />
      </>
    );
  }

  if (guestView === "story") {
    return (
      <>
        <LandingTop />
        <StoryView />
        <Footer />
      </>
    );
  }

  if (guestView === "note") {
    return (
      <>
        <LandingTop />
        <NoteView />
        <Footer />
      </>
    );
  }

  const filteredStories = stories.filter(
    (s) => archiveCat === "All" || s.cat === archiveCat
  );
  const filteredNotes = notes.filter((p) => communityCat === "All" || p.sp === communityCat);

  return (
    <>
      <LandingTop />
      <Hero />
      <Pills />
      <div className="land-sec">
        <h2>Archives</h2>
        <span>{filteredStories.length} stories</span>
      </div>
      {loadingContent ? (
        <StoryGridSkeleton />
      ) : filteredStories.length > 0 ? (
        <div className="grid" style={{ paddingBottom: "24px" }}>
          {filteredStories.map((s) => <StoryCard key={s.id} s={s} />)}
        </div>
      ) : (
        <EmptyState
          compact
          icon="archives"
          title={archiveCat === "All" ? "No stories yet" : `No ${archiveCat} stories yet`}
          message="Be the first to tell your story in the archives."
          actionLabel={archiveCat === "All" ? "Tell your story" : "View all stories"}
          onAction={() => (archiveCat === "All" ? auth("up") : setArchiveCat("All"))}
        />
      )}
      <div className="land-sec">
        <h2>Community</h2>
        <span>{filteredNotes.length} posts</span>
      </div>
      {loadingContent ? (
        <FeedSkeleton />
      ) : filteredNotes.length > 0 ? (
        <div
          className="grid"
          style={show < filteredNotes.length ? { paddingBottom: "18px" } : undefined}
        >
          {filteredNotes.slice(0, show).map((p) => <NoteCard key={p.id} p={p} />)}
        </div>
      ) : (
        <EmptyState
          compact
          icon="communities"
          title={communityCat === "All" ? "No posts yet" : `No ${communityCat} posts yet`}
          message="Start the conversation — your post will show up here."
          actionLabel={communityCat === "All" ? "Sign up to post" : "View all posts"}
          onAction={() => (communityCat === "All" ? auth("up") : setCommunityCat("All"))}
        />
      )}
      {show < filteredNotes.length && (
        <div style={{ padding: "0 35px 100px", textAlign: "center" }}>
          <button
            className="btn grey"
            style={{ padding: "12px 24px" }}
            onClick={() => { pulseLoadingMore(); setShow((s) => s + 6); }}
            disabled={loadingMore}
          >
            {loadingMore ? <><Spinner /> Loading…</> : "Load more posts"}
          </button>
        </div>
      )}
      <Footer />
    </>
  );
};

export const CommunitiesView: React.FC = () => {
  const { sports, rank, notes, show, setShow, communityCat, setCommunityCat, loadingMore, pulseLoadingMore, loadingContent } = useZoid();
  const filtered = notes.filter((p) => communityCat === "All" || p.sp === communityCat);
  const ranked = rank(filtered);

  return (
    <div className="main col">
      <MobileTop />
      <div className="hd">Communities</div>
      {sports.length > 0 && (
        <div className="sub">Picked for the sports you follow</div>
      )}
      <Composer />
      <Pills kind="communities" />
      {loadingContent ? (
        <FeedSkeleton />
      ) : ranked.length === 0 ? (
        <EmptyState
          icon="communities"
          title={communityCat === "All" ? "No posts yet" : `No ${communityCat} posts yet`}
          message={
            communityCat === "All"
              ? "Share what's happening in your game and be the first post here."
              : `Nothing in ${communityCat} yet. Try another category, or make the first post.`
          }
          actionLabel={communityCat === "All" ? undefined : "View all posts"}
          onAction={() => setCommunityCat("All")}
        />
      ) : (
        ranked.slice(0, show).map((p) => <NoteCard key={p.id} p={p} />)
      )}
      {show < ranked.length && (
        <button
          className="btn grey"
          style={{ width: "100%", padding: "12px" }}
          onClick={() => { pulseLoadingMore(); setShow((s) => s + 6); }}
          disabled={loadingMore}
        >
          {loadingMore ? <><Spinner /> Loading…</> : "Load more posts"}
        </button>
      )}
    </div>
  );
};

export const ArchivesView: React.FC = () => {
  const { signed, rank, stories, archiveCat, setArchiveCat, go, auth, loadingContent } = useZoid();
  const activeCat = archiveCat;
  const list = rank(stories.filter((s) => activeCat === "All" || s.cat === activeCat));

  return (
    <div className="main">
      {signed && <MobileTop />}
      <div className="hd" style={{ padding: "16px 35px 0" }}>
        Archives
      </div>
      <Pills />
      {loadingContent ? (
        <StoryGridSkeleton />
      ) : list.length > 0 ? (
        <div className="grid">
          {list.map((s) => <StoryCard key={s.id} s={s} />)}
        </div>
      ) : (
        <EmptyState
          icon="archives"
          title={activeCat === "All" ? "No stories yet" : `No ${activeCat} stories yet`}
          message={
            activeCat === "All"
              ? "The archives are waiting for their first story. Yours could be next."
              : `No ${activeCat} stories yet. Browse another category, or tell the first one.`
          }
          actionLabel={activeCat === "All" ? "Tell your story" : "View all stories"}
          onAction={() => {
            if (activeCat === "All") {
              if (signed) go("write");
              else auth("up");
            } else {
              setArchiveCat("All");
            }
          }}
        />
      )}
      <button className="fab" onClick={() => go("write")}>
        <Icon name="plus" />
        <span>Tell your story</span>
      </button>
    </div>
  );
};

export const StoryView: React.FC = () => {
  const { signed, reg, idx, stories, authorName, go, rt, rd, loadingContent } = useZoid();
  const s = reg[idx] as StoryItem | undefined;
  if (loadingContent) return <StoryDetailSkeleton />;
  if (!s) return null;

  const otherStories = stories.filter(
    (x) => authorName(x) === authorName(s) && x.id !== s.id
  );

  return (
    <div className="main">
      {signed && <MobileTop />}
      <div className="art">
        <div className="hd" style={{ paddingTop: 0 }}>
          <span
            style={{ cursor: "pointer" }}
            onClick={() => go(signed ? "archives" : "communities")}
          >
            <Icon name="back" />
          </span>
        </div>
        <h1>{s.t}</h1>
        <h2>{s.s}</h2>
        <div className="row" style={{ marginBottom: "22px" }}>
          <Av c={s.c} s={40} />
          <div>
            <b>{authorName(s)}</b>
            <br />
            <small style={{ color: "var(--mute)" }}>
              {s.d} {"\u00b7"} {s.min} min read
            </small>
          </div>
        </div>
        <div className="body">
          {(s.body || DEF).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <Acts item={s} />
        <div className="stat">
          <span>
            {s.l} Likes {"\u00b7"} {countReplies(s)} Replies
          </span>
        </div>
        <ReplyInput id={s.id} placeholder="Write a reply" value={rt ? "" : rd} />
        <div>
          <Replies item={s} />
        </div>
        {otherStories.length > 0 && (
          <div className="moreby">
            <h3>More from {authorName(s)}</h3>
            <div className="mf">
              {otherStories.map((st) => (
                <StoryCard key={st.id} s={st} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const WriteView: React.FC = () => {
  const { go, w, setW, publish, dynamicCats } = useZoid();

  return (
    <div className="main">
      <MobileTop />
      <div className="art">
        <div className="hd" style={{ paddingTop: 0 }}>
          <span style={{ cursor: "pointer" }} onClick={() => go("archives")}>
            <Icon name="back" />
          </span>
          Tell your story
        </div>
        <input
          className="inp"
          placeholder="Title"
          value={w.t}
          onChange={(e) => setW((prev) => ({ ...prev, t: e.target.value }))}
        />
        <input
          className="inp"
          placeholder="Subtitle"
          value={w.s}
          onChange={(e) => setW((prev) => ({ ...prev, s: e.target.value }))}
        />
        <select
          className="inp"
          aria-label="Story category"
          value={w.cat}
          onChange={(e) => setW((prev) => ({ ...prev, cat: e.target.value }))}
        >
          {dynamicCats.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <textarea
          className="inp"
          style={{ minHeight: "260px", font: "19px/1.7 var(--serif)" }}
          placeholder="Write your story..."
          value={w.b}
          onChange={(e) => setW((prev) => ({ ...prev, b: e.target.value }))}
        />
        <button
          className="btn"
          style={{ padding: "12px 22px" }}
          onClick={publish}
        >
          Publish
        </button>
      </div>
    </div>
  );
};

export const EventsView: React.FC = () => (
  <div className="main">
    <MobileTop />
    <EmptyState
      icon="events"
      title="Coming soon"
      message="Events are on the way. Check back soon."
    />
  </div>
);

const EditPanel: React.FC = () => {
  const { ed, setEd, user, saveProfile, savingProfile, setEdit } = useZoid();
  const coverRef = useRef<HTMLInputElement>(null);
  const avatarRef = useRef<HTMLInputElement>(null);

  if (!ed) return null;

  const pickCoverFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    pickImageFile(e, (v) =>
      setEd((prev) =>
        prev
          ? { ...prev, cover: `url(${v}) center/cover`, coverFile: file, coverPreview: v }
          : prev
      )
    );
  };

  const pickAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    pickImageFile(e, (v) =>
      setEd((prev) =>
        prev ? { ...prev, avatar: v, avatarFile: file, avatarPreview: v } : prev
      )
    );
  };

  // Removing a newly picked (not yet saved) file just drops the local
  // preview; removing the saved image is sent on Save and the backend
  // deletes the stored file then.
  const hasAvatar = Boolean(ed.avatar);
  const hasCoverImage = /^url\(/.test(ed.cover);

  return (
    <div className="box">
      <h3>Edit profile</h3>
      <label className="flabel" htmlFor="ep-name">
        Name
      </label>
      <input
        id="ep-name"
        className="inp"
        value={ed.name}
        onChange={(e) =>
          setEd((prev) => (prev ? { ...prev, name: e.target.value } : prev))
        }
        placeholder="Your name"
      />
      <label className="flabel" htmlFor="ep-username">
        Username
      </label>
      <input
        id="ep-username"
        className="inp"
        value={ed.username}
        onChange={(e) =>
          setEd((prev) => (prev ? { ...prev, username: e.target.value } : prev))
        }
        placeholder="username"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
      />
      <p className="fhint">@{ed.username.trim().replace(/^@+/, "").toLowerCase() || "username"} · 3–30 characters: letters, numbers and underscores. If it's taken, saving will tell you.</p>
      <label className="flabel" htmlFor="ep-bio">
        Bio
      </label>
      <textarea
        id="ep-bio"
        className="inp biobox"
        value={ed.bio}
        onChange={(e) =>
          setEd((prev) => (prev ? { ...prev, bio: e.target.value } : prev))
        }
        placeholder="Tell people who you are..."
        rows={3}
        maxLength={500}
      />
      <p className="fhint">{ed.bio.length}/500</p>
      <h3 style={{ marginTop: "16px" }}>Favorite sports</h3>
      <p className="fhint">
        Sports you follow. Your feed puts stories and posts from these
        first.
      </p>
      <div className="sg">
        {SPORTS.map(([name, emoji]) => (
          <button
            key={name}
            type="button"
            className={`chp${ed.sports.includes(name) ? " on" : ""}`}
            onClick={() =>
              setEd((prev) =>
                prev
                  ? {
                      ...prev,
                      sports: prev.sports.includes(name)
                        ? prev.sports.filter((s) => s !== name)
                        : [...prev.sports, name],
                    }
                  : prev
              )
            }
          >
            {emoji} {name}
          </button>
        ))}
      </div>
      <h3>Cover</h3>
      <div className="cvp" style={{ background: ed.cover }} />
      <div className="swat">
        {COVERS.map((c, i) => (
          <i
            key={i}
            style={{ background: c }}
            onClick={() =>
              setEd((prev) =>
                prev ? { ...prev, cover: c, coverFile: null, coverPreview: null } : prev
              )
            }
          />
        ))}
        <button
          className="btn grey up"
          onClick={() => coverRef.current?.click()}
        >
          <Icon name="upload" />
          Upload
        </button>
        {hasCoverImage && (
          <button
            className="btn grey up danger"
            onClick={() =>
              setEd((prev) =>
                prev
                  ? {
                      ...prev,
                      cover: COVERS[0],
                      coverFile: null,
                      coverPreview: null,
                    }
                  : prev
              )
            }
          >
            <Icon name="trash" />
            Remove cover
          </button>
        )}
      </div>
      <h3 style={{ marginTop: "16px" }}>Profile picture</h3>
      <div className="row">
        <div
          className="pvav"
          style={
            ed.avatar
              ? { background: `url(${ed.avatar}) center/cover` }
              : undefined
          }
        >
          {!ed.avatar && <Av c={user.c} s={84} />}
        </div>
        <button
          className="btn grey up"
          onClick={() => avatarRef.current?.click()}
        >
          <Icon name="upload" />
          Upload photo
        </button>
        {hasAvatar && (
          <button
            className="btn grey up danger"
            onClick={() =>
              setEd((prev) =>
                prev
                  ? { ...prev, avatar: null, avatarFile: null, avatarPreview: null }
                  : prev
              )
            }
          >
            <Icon name="trash" />
            Remove photo
          </button>
        )}
      </div>
      <input
        ref={coverRef}
        id="cf"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={pickCoverFile}
      />
      <input
        ref={avatarRef}
        id="af"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={pickAvatarFile}
      />
      <div className="row" style={{ marginTop: "16px" }}>
        <button className="btn" onClick={() => void saveProfile()} disabled={savingProfile}>
          {savingProfile ? <><Spinner /> Saving…</> : "Save"}
        </button>
        <button className="btn grey" onClick={() => setEdit(false)} disabled={savingProfile}>
          Cancel
        </button>
      </div>
    </div>
  );
};

export const ProfileView: React.FC = () => {
  const { ptab, setPtab, notes, stories, user, openEdit, edit, ed, go, loadingContent } = useZoid();
  const isNotes = ptab === "notes";
  const myNotes = notes.filter((x) => x.me);
  const myStories = stories.filter((x) => x.me);

  if (loadingContent) return <ProfileSkeleton tab={ptab} />;

  return (
    <div className="main col">
      <MobileTop />
      <div className="ban" style={{ background: user.cover }} />
      <div
        className="pav"
        style={
          user.avatar
            ? { background: `url(${user.avatar}) center/cover` }
            : undefined
        }
      >
        {!user.avatar && <Av c={user.c} s={88} />}
      </div>
      <div className="pinfo">
        <div className="row">
          <div style={{ flex: 1 }}>
            <h2>{user.name}</h2>
            <div style={{ color: "var(--mute)" }}>
              {user.tag} {"\u00b7"} Joined {user.joined}
            </div>
          </div>
          <button className="btn grey" onClick={openEdit}>
            Edit profile
          </button>
        </div>
        <p>{user.bio}</p>
        <div className="pst">
          <span>
            <b>{myStories.length}</b> Archives
          </span>
          <span>
            <b>{myNotes.length}</b> Notes
          </span>
        </div>
      </div>
      {edit && ed && <EditPanel />}
      <div className="ptabs">
        <button
          className={isNotes ? "on" : undefined}
          onClick={() => setPtab("notes")}
        >
          Notes
        </button>
        <button
          className={!isNotes ? "on" : undefined}
          onClick={() => setPtab("archives")}
        >
          Archives
        </button>
      </div>
      {isNotes ? (
        myNotes.length > 0 ? (
          myNotes.map((p) => <NoteCard key={p.id} p={p} />)
        ) : (
          <EmptyState
            compact
            icon="communities"
            title="No notes yet"
            message="Share a quick update with the community — it will appear here."
            actionLabel="Go to Communities"
            onAction={() => go("communities")}
          />
        )
      ) : myStories.length > 0 ? (
        myStories.map((s) => <StoryCard key={s.id} s={s} />)
      ) : (
        <EmptyState
          compact
          icon="archives"
          title="No archives yet"
          message="Tell your story and it will be kept here in your archives."
          actionLabel="Tell your story"
          onAction={() => go("write")}
        />
      )}
    </div>
  );
};

export const MoreView: React.FC = () => {
  const { go, signOut } = useZoid();

  return (
    <div className="main">
      <MobileTop />
      <div className="menu">
        <div className="hd">More</div>
        <div className="mgrp">
          <button className="nav" onClick={() => go("settings")}>
            <Icon name="settings" />
            <span>
              Settings<small>Notifications and your account</small>
            </span>
          </button>
          <button className="nav" onClick={() => go("about")}>
            <Icon name="about" />
            <span>
              About Zoid<small>Our story</small>
            </span>
          </button>
        </div>
        <div className="mgrp">
          <button className="nav" onClick={signOut}>
            <Icon name="out" />
            <span>
              Sign out<small>See you soon</small>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

const Toggle: React.FC<{ on: boolean; onToggle: () => void }> = ({
  on,
  onToggle,
}) => (
  <button
    className={`tg${on ? " on" : ""}`}
    onClick={onToggle}
    aria-pressed={on}
  >
    <i />
  </button>
);

export const SettingsView: React.FC = () => {
  const { go, settings, toggleSetting, dark, toggleDark } = useZoid();

  return (
    <div className="main">
      <MobileTop />
      <div className="menu">
        <div className="hd">
          <span style={{ cursor: "pointer" }} onClick={() => go("more")}>
            <Icon name="back" />
          </span>
          Settings
        </div>
        <div className="mgrp">
          <div className="nav">
            <Icon name="bell" />
            <span>
              Notifications<small>Likes, replies and new stories</small>
            </span>
            <Toggle on={settings.n} onToggle={() => toggleSetting("n")} />
          </div>
          <div className="nav">
            <Icon name="mail" />
            <span>
              Email digest<small>A weekly roundup</small>
            </span>
            <Toggle on={settings.d} onToggle={() => toggleSetting("d")} />
          </div>
          <div className="nav">
            <Icon name="moon" />
            <span>
              Dark mode<small>Switch between dark and light</small>
            </span>
            <Toggle on={dark} onToggle={toggleDark} />
          </div>
        </div>
      </div>
    </div>
  );
};

export const AboutView: React.FC = () => {
  const { go } = useZoid();

  return (
    <div className="main">
      <MobileTop />
      <div className="art">
        <div className="hd" style={{ paddingTop: 0 }}>
          <span style={{ cursor: "pointer" }} onClick={() => go("more")}>
            <Icon name="back" />
          </span>
          About Zoid
        </div>
        <h1>Every athlete has a story.</h1>
        <div className="body">
          <p>
            Zoid Archives is a home for sports communities and the stories behind
            the games. Post quick updates in Communities. Tell the long version
            in Archives.
          </p>
        </div>
      </div>
    </div>
  );
};

export const NoteView: React.FC = () => {
  const { signed, reg, idx, go, authorName, rt, rd, loadingContent } = useZoid();
  const p = reg[idx] as NoteItem | undefined;
  if (loadingContent) return <NoteDetailSkeleton />;
  if (!p) return null;

  return (
    <div className="main col">
      {signed && <MobileTop />}
      <div className="hd">
        <span style={{ cursor: "pointer" }} onClick={() => go("communities")}>
          <Icon name="back" />
        </span>
        Post
      </div>
      <div className="row" style={{ marginBottom: "12px" }}>
        <Av c={p.c} s={40} />
        <div>
          <b>{authorName(p)}</b>
          <br />
          <small style={{ color: "var(--mute)" }}>7h</small>
        </div>
      </div>
      <div style={{ marginBottom: "14px", fontSize: "17px" }}>{p.t}</div>
      <Media p={p} h={280} />
      <Acts item={p} />
      <div className="stat">
        <span>
          {p.l} Likes {"\u00b7"} {countReplies(p)} Replies
        </span>
        <span>Dec 15 at 9:00 AM</span>
      </div>
      <ReplyInput id={p.id} placeholder="Write a reply" value={rt ? "" : rd} />
      <div>
        <Replies item={p} />
      </div>
    </div>
  );
};

const NoteRight: React.FC = () => {
  const { reg, idx, authorName, go } = useZoid();
  const p = reg[idx] as NoteItem | undefined;
  if (!p) return null;

  return (
    <div className="right">
      <div className="search">
        <Icon name="search" />
        Search Zoid
      </div>
      <div className="box">
        <h3>Relevant people</h3>
        <div className="row">
          <Av c={p.c} s={40} />
          <b>{authorName(p)}</b>
        </div>
      </div>
      <div className="box tc">
        <h3 style={{ fontSize: "20px" }}>Tell your story</h3>
        <p>Share the game that shaped you.</p>
        <button className="btn" onClick={() => go("write")}>
          Start writing
        </button>
      </div>
    </div>
  );
};

export const AppShellView: React.FC = () => {
  const { view } = useZoid();
  const cur =
    view === "note"
      ? "communities"
      : view === "story" || view === "write"
      ? "archives"
      : view === "settings" || view === "about"
      ? "more"
      : view;
  const isNote = view === "note";

  return (
    <>
      <div className={`shell${isNote ? "" : " wide"}`}>
        <Sidebar cur={cur} />
        {view === "communities" && <CommunitiesView />}
        {view === "archives" && <ArchivesView />}
        {view === "story" && <StoryView />}
        {view === "write" && <WriteView />}
        {view === "events" && <EventsView />}
        {view === "profile" && <ProfileView />}
        {view === "more" && <MoreView />}
        {view === "settings" && <SettingsView />}
        {view === "about" && <AboutView />}
        {view === "note" && <NoteView />}
        {isNote && <NoteRight />}
      </div>
      <TabBar cur={cur} />
    </>
  );
};
