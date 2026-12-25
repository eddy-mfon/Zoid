import React, { useRef } from "react";
import { useZoid } from "@/contexts/ZoidPrototypeContext";
import {
  countReplies,
  EMOJI_LIST,
  G,
  NAV,
  NoteItem,
  ReplyItem,
  StoryItem,
  ViewName,
} from "@/lib/zoidData";
import { Icon, IconName } from "./Icon";

export function pickImageFile(
  e: React.ChangeEvent<HTMLInputElement>,
  cb: (dataUrl: string) => void
) {
  const f = e.target.files?.[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    if (typeof r.result === "string") {
      cb(r.result);
    }
  };
  r.readAsDataURL(f);
}

export const Ph: React.FC<{ c: string; s: number; photo?: string }> = ({
  c,
  s,
  photo,
}) => (
  <div
    className="ph"
    style={
      {
        "--c": c,
        width: `${s}px`,
        height: `${s}px`,
        ...(photo ? { background: `url(${photo}) center/cover` } : {}),
      } as React.CSSProperties
    }
  >
    {!photo && (
      <svg viewBox="0 0 40 40">
        <circle cx="20" cy="15" r="7" />
        <path d="M6 40c0-9 6-14 14-14s14 5 14 14z" />
      </svg>
    )}
  </div>
);

export const Av: React.FC<{ c: string; s: number }> = ({ c, s }) => (
  <Ph c={c} s={s} />
);

export const Logo: React.FC<{ centered?: boolean; onClick?: () => void }> = ({
  centered,
  onClick,
}) => (
  <div
    className="logo"
    style={{
      ...(centered ? { justifyContent: "center" } : {}),
      ...(onClick ? { cursor: "pointer" } : {}),
    }}
    onClick={onClick}
  >
    <span className="logo-mark">
      <img src="/zoid-logo.svg" alt="Zoid" />
    </span>
    zoid
  </div>
);

export const Pills: React.FC<{ kind?: "archives" | "communities" }> = ({
  kind = "archives",
}) => {
  const { communityCat, setCommunityCat, archiveCat, setArchiveCat, dynamicCats } =
    useZoid();
  const listRef = useRef<HTMLDivElement>(null);
  // Each section owns its filter: Communities pills drive the community
  // feed, Archives pills drive the archive feed (and the landing
  // archives section). The landing community section follows the
  // community filter, so the two never fight over one shared value.
  const value = kind === "communities" ? communityCat : archiveCat;
  const onChange = kind === "communities" ? setCommunityCat : setArchiveCat;
  const options = ["All", ...dynamicCats];

  return (
    <div className="pills" ref={listRef}>
      {options.map((c) => (
        <button
          key={c}
          className={`pill${c === value ? " on" : ""}`}
          onClick={() => onChange(c)}
        >
          {c}
        </button>
      ))}
      <button
        className="chev"
        onClick={() => {
          if (listRef.current) {
            listRef.current.scrollLeft += 240;
          }
        }}
      >
        &rsaquo;
      </button>
    </div>
  );
};

export const Acts: React.FC<{
  item: { id: number; l: number; liked: boolean; replies: ReplyItem[] };
}> = ({ item }) => {
  const { lk, openItem, share } = useZoid();

  return (
    <div className="acts">
      <button
        className={`ab${item.liked ? " liked" : ""}`}
        onClick={(e) => {
          e.stopPropagation();
          lk(item.id);
        }}
      >
        <Icon name="heart" />
        {item.l}
      </button>
      <button
        className="ab"
        onClick={(e) => {
          e.stopPropagation();
          openItem(item.id);
        }}
      >
        <Icon name="cm" />
        {countReplies(item)}
      </button>
      <button
        className="ab"
        onClick={(e) => {
          e.stopPropagation();
          share();
        }}
      >
        <Icon name="sh" />
      </button>
    </div>
  );
};

export const Media: React.FC<{
  p: {
    id: number;
    photo?: string;
    img?: number;
    e?: [string, string];
    embedPhoto?: string;
  };
  h: number;
}> = ({ p, h }) => (
  <>
    {p.photo ? (
      <div
        className="img"
        style={
          {
            "--g": `url(${p.photo}) center/cover`,
            height: `${h}px`,
          } as React.CSSProperties
        }
      />
    ) : p.img != null ? (
      <div
        className="img"
        style={
          {
            "--g": G[p.img],
            height: `${h}px`,
          } as React.CSSProperties
        }
      />
    ) : null}
    {p.e && (
      <div className="emb">
        <div>
          <span>{p.e[0]}</span>
          {p.e[1]}
        </div>
        <i
          style={
            {
              "--g": p.embedPhoto
                ? `url(${p.embedPhoto}) center/cover`
                : G[p.id % 4],
            } as React.CSSProperties
          }
        />
      </div>
    )}
  </>
);

export const NoteCard: React.FC<{ p: NoteItem }> = ({ p }) => {
  const { openItem, authorName } = useZoid();
  return (
    <div className="card" onClick={() => openItem(p.id)}>
      <div className="who">
        <Av c={p.c} s={24} />
        {authorName(p)}
      </div>
      <p>{p.t}</p>
      <Media p={p} h={200} />
      <Acts item={p} />
    </div>
  );
};

export const StoryCard: React.FC<{ s: StoryItem }> = ({ s }) => {
  const { openItem, authorName } = useZoid();
  return (
    <div className="card story" onClick={() => openItem(s.id)}>
      <div
        className="cover"
        style={
          {
            "--g": s.photo ? `url(${s.photo}) center/cover` : G[s.id % 4],
          } as React.CSSProperties
        }
      />
      <div className="who">
        <Av c={s.c} s={24} />
        {authorName(s)}
      </div>
      <h3>{s.t}</h3>
      <p>{s.s}</p>
      <div className="meta sp">
        <span>
          {s.min} min read {"\u00b7"} {s.d}
        </span>
      </div>
      <Acts item={s} />
    </div>
  );
};

export const Footer: React.FC = () => (
  <div className="foot">
    <span>{"\u00a9"} Zoid Archives</span>
    <div>
      <span>Privacy</span>
      <span>Terms</span>
      <span>Accessibility</span>
      <span>Collection notice</span>
    </div>
  </div>
);

export const MobileTop: React.FC = () => (
  <div className="mtop">
    <Logo />
  </div>
);

export const Sidebar: React.FC<{ cur: ViewName }> = ({ cur }) => {
  const { go } = useZoid();
  return (
    <div className="side">
      <Logo />
      {NAV.map(([key, label]) => (
        <button
          key={key}
          className={`nav${key === cur ? " on" : ""}`}
          onClick={() => go(key)}
        >
          <Icon name={key as IconName} />
          {label}
        </button>
      ))}
    </div>
  );
};

export const TabBar: React.FC<{ cur: ViewName }> = ({ cur }) => {
  const { go } = useZoid();
  return (
    <div className="tabs">
      {NAV.map(([key, label]) => (
        <button
          key={key}
          className={key === cur ? "on" : undefined}
          onClick={() => go(key)}
        >
          <Icon name={key as IconName} />
          {label}
        </button>
      ))}
    </div>
  );
};

export const ReplyInput: React.FC<{
  id: number;
  placeholder: string;
  value: string;
}> = ({ id, placeholder, value }) => {
  const { signed, auth, setRd, addReply } = useZoid();
  return (
    <div className="rin">
      <input
        placeholder={signed ? placeholder : "Sign in to reply"}
        value={signed ? value : ""}
        readOnly={!signed}
        onFocus={() => {
          if (!signed) auth("up");
        }}
        onChange={(e) => {
          if (!signed) {
            auth("up");
            return;
          }
          setRd(e.target.value);
        }}
      />
      <button
        className="btn"
        onClick={() => {
          if (!signed) {
            auth("up");
            return;
          }
          addReply(id);
        }}
      >
        Reply
      </button>
    </div>
  );
};

export const Replies: React.FC<{ item: { replies: ReplyItem[] } }> = ({
  item,
}) => {
  const { signed, auth, authorName, lk, rt, setRt, rd, setRd } = useZoid();
  return (
    <>
      {item.replies.map((r) => (
        <div className="rp" key={r.id}>
          <div className="who">
            <Av c={r.c} s={28} />
            {authorName(r)}
          </div>
          <div>{r.t}</div>
          <div className="acts">
            <button
              className={`ab${r.liked ? " liked" : ""}`}
              onClick={() => lk(r.id)}
            >
              <Icon name="heart" />
              {r.l}
            </button>
            <button
              className="ab"
              onClick={() => {
                if (!signed) {
                  auth("up");
                  return;
                }
                setRt(r.id);
                setRd("");
              }}
            >
              <Icon name="cm" />
              Reply
            </button>
          </div>
          {signed && rt === r.id && (
            <ReplyInput
              id={r.id}
              placeholder={`Reply to ${authorName(r)}`}
              value={rd}
            />
          )}
          {r.replies.length > 0 && (
            <div className="kids">
              <Replies item={r} />
            </div>
          )}
        </div>
      ))}
    </>
  );
};

export const Composer: React.FC = () => {
  const {
    draft,
    setDraft,
    pimg,
    setPimg,
    plink,
    setPlink,
    emo,
    setEmo,
    post,
    postCat,
    setPostCat,
    dynamicCats,
  } = useZoid();
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div className="comp">
      <textarea
        placeholder="What’s happening in your game?"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
      />
      <div className="comp-cat">
        <span>Category</span>
        <select
          className="inp"
          aria-label="Post category"
          value={postCat}
          onChange={(e) => setPostCat(e.target.value)}
        >
          {dynamicCats.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      {pimg && (
        <div
          className="img"
          style={
            {
              "--g": `url(${pimg}) center/cover`,
              height: "160px",
            } as React.CSSProperties
          }
        />
      )}
      {plink !== null && (
        <input
          className="inp"
          placeholder="Paste a link"
          value={plink}
          onChange={(e) => setPlink(e.target.value)}
        />
      )}
      {emo && (
        <div className="emo">
          {EMOJI_LIST.map((em) => (
            <button key={em} onClick={() => setDraft(draft + em)}>
              {em}
            </button>
          ))}
        </div>
      )}
      <div className="ctools">
        <div className="tools">
          <button onClick={() => setEmo((v) => !v)}>
            <Icon name="smile" />
          </button>
          <button onClick={() => fileRef.current?.click()}>
            <Icon name="image" />
          </button>
          <button onClick={() => setPlink(plink === null ? "" : null)}>
            <Icon name="link" />
          </button>
        </div>
        <button className="btn" onClick={post}>
          Post
        </button>
      </div>
      <input
        ref={fileRef}
        id="fi"
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => pickImageFile(e, (v) => setPimg(v))}
      />
    </div>
  );
};
