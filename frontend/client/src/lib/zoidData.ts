export type ViewName =
  | "communities"
  | "archives"
  | "story"
  | "write"
  | "events"
  | "profile"
  | "more"
  | "settings"
  | "about"
  | "note";

export interface MemberProfile {
  n: string;
  sp: string;
  c: string;
  q: string;
  photo?: string;
}

export interface ReplyItem {
  id: number;
  k: "r";
  a: string;
  c: string;
  t: string;
  l: number;
  liked: boolean;
  me?: boolean;
  replies: ReplyItem[];
}

export interface NoteItem {
  id: number;
  k: "n";
  a: string;
  c: string;
  t: string;
  sp?: string;
  img?: number;
  photo?: string;
  e?: [string, string];
  embedPhoto?: string;
  l: number;
  liked: boolean;
  me?: boolean;
  replies: ReplyItem[];
}

export interface StoryItem {
  id: number;
  k: "s";
  t: string;
  s: string;
  a: string;
  c: string;
  d: string;
  cat: string;
  l: number;
  min: number;
  photo?: string;
  liked: boolean;
  me?: boolean;
  body?: string[];
  replies: ReplyItem[];
}

export type FeedItem = NoteItem | StoryItem | ReplyItem;

export interface UserState {
  name: string;
  tag: string;
  bio: string;
  cover: string;
  avatar: string | null;
  joined: string;
  c: string;
  email?: string;
}

export const SPORTS: [string, string][] = [
  ["Football", "\u26bd"],
  ["Basketball", "\ud83c\udfc0"],
  ["Tennis", "\ud83c\udfbe"],
  ["Table Tennis", "\ud83c\udfd3"],
  ["Athletics", "\ud83c\udfc3"],
  ["Boxing", "\ud83e\udd4a"],
  ["Cricket", "\ud83c\udfcf"],
  ["Rugby", "\ud83c\udfc9"],
  ["Volleyball", "\ud83c\udfd0"],
  ["Golf", "\u26f3"],
  ["Swimming", "\ud83c\udfca"],
  ["Baseball", "\u26be"],
  ["Formula 1", "\ud83c\udfce\ufe0f"],
  ["Cycling", "\ud83d\udeb4"],
  ["Badminton", "\ud83c\udff8"],
  ["Hockey", "\ud83c\udfd2"],
  ["Wrestling", "\ud83e\udd3c"],
  ["Gymnastics", "\ud83e\udd38"],
  ["MMA", "\ud83e\udd4b"],
  ["Handball", "\ud83e\udd3e"],
];

export const CATS = ["All", ...SPORTS.map(([name]) => name)] as const;

/** Every selectable sport category (dropdown source; users pick, never type). */
export const SPORT_CATEGORIES: string[] = SPORTS.map(([name]) => name);

/** Normalize a category label so duplicates never differ by case/spacing. */
export function normalizeCategory(raw: string): string {
  const clean = raw.trim().replace(/\s+/g, " ");
  const known = SPORT_CATEGORIES.find(
    (c) => c.toLowerCase() === clean.toLowerCase()
  );
  return known ?? clean;
}

/**
 * Categories actually in use: the built-in sport list first, then any
 * additional categories present in content (e.g. added later by the
 * backend auto-categorization item), each once, case-insensitively.
 */
export function categoriesInUse(values: Array<string | undefined>): string[] {
  const seen = new Set<string>(SPORT_CATEGORIES.map((c) => c.toLowerCase()));
  const extra: string[] = [];
  for (const v of values) {
    if (!v) continue;
    const norm = normalizeCategory(v);
    const key = norm.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      extra.push(norm);
    }
  }
  return [...SPORT_CATEGORIES, ...extra];
}

export const G = [
  "linear-gradient(135deg,#3a4a3c,#9aa27a)",
  "linear-gradient(135deg,#2c3340,#7f8fa6)",
  "linear-gradient(135deg,#4a3a2c,#c79a6a)",
  "linear-gradient(135deg,#3b2c40,#a67fa0)",
] as const;

export const COVERS = [
  "linear-gradient(135deg,#d92626,#800707)",
  "linear-gradient(135deg,#2c3340,#7f8fa6)",
  "linear-gradient(135deg,#3a4a3c,#9aa27a)",
  "linear-gradient(135deg,#4a3a2c,#c79a6a)",
  "#6b3a52",
  "#1f2022",
] as const;

export const MEM: MemberProfile[] = [
  { n: "Amara Okafor", sp: "Football", c: "#a6637f", q: "I learned the game on a pitch with no grass." },
  { n: "Tunde Bakare", sp: "Basketball", c: "#6b8fa6", q: "My first court was a bent hoop on a mango tree." },
  { n: "Ife Adeyemi", sp: "Table Tennis", c: "#6ba68a", q: "Six a.m. rallies taught me patience." },
  { n: "Ngozi Eze", sp: "Tennis", c: "#8a6ba6", q: "I started serving at thirty. Never too late." },
  { n: "Kemi Adebayo", sp: "Athletics", c: "#a69a6b", q: "Last place that day. Proudest finish of my life." },
];

export const ATH: MemberProfile[] = [
  {
    n: "Lionel Messi",
    sp: "Football",
    c: "#6b8fa6",
    q: "8 Ballon d\u2019Or wins and the 2022 World Cup.",
    photo: "/athletes/buenos-aires-argentina-lionel-messi-of-argentina-celebrates-after-scoring-the-teams-third.webp",
  },
  {
    n: "Usain Bolt",
    sp: "Athletics",
    c: "#a69a6b",
    q: "World records of 9.58s over 100m and 19.19s over 200m.",
    photo: "/athletes/berlin-usain-bolt-of-jamaica-celebrates-winning-the-gold-medal-in-the-mens-100-metres-final.png",
  },
  {
    n: "Roger Federer",
    sp: "Tennis",
    c: "#6ba68a",
    q: "20 Grand Slam singles titles.",
    photo: "/athletes/nadal.png",
  },
  {
    n: "Cristiano Ronaldo",
    sp: "Football",
    c: "#a6637f",
    q: "5 Ballon d\u2019Or wins and the most international goals ever.",
    photo: "/athletes/kiev-ukraine-cristiano-ronaldo-of-real-madrid-lifts-the-uefa-champions-league-trophy-following.png",
  },
  {
    n: "Tiger Woods",
    sp: "Golf",
    c: "#8a6ba6",
    q: "15 major championships.",
    photo: "/athletes/Michael-Phelps-celebrates-gold-medals-2016-Olympics.png",
  },
  {
    n: "LeBron James",
    sp: "Basketball",
    c: "#c79a6a",
    q: "4 NBA titles and the league\u2019s all-time leading scorer.",
    photo: "/athletes/boston-massachusetts-giannis-antetokounmpo-of-the-milwaukee-bucks-dunks-and-scores-against.png",
  },
  {
    n: "Serena Williams",
    sp: "Tennis",
    c: "#d97fa8",
    q: "23 Grand Slam singles titles.",
    photo: "/athletes/Zz3h1K8jQArT1Eo__20220605_RG_PB1_7372.png",
  },
];

export const NAV: [ViewName, string][] = [
  ["communities", "Communities"],
  ["archives", "Archives"],
  ["events", "Events"],
  ["profile", "Profile"],
  ["more", "More"],
];

export const DEF = [
  "My father kept the number in a drawer for thirty years. He never said why. I found it the week we sold the house, folded under a shirt that still smelled of cedar.",
  "It was a 10, cut from yellow felt, stitched by hand. The jersey it belonged to never existed. He had meant to make one, and then life asked for other things.",
  "So I made it. This is what happened when I wore it on the pitch at Eket, in front of twelve strangers and one old friend of his who stood very still on the touchline.",
];

const EXTRA_NOTES: [string, string][] = [
  ["Sunday league is the real Champions League.", "Football"],
  ["Who else watched the Eket derby? Unreal atmosphere.", "Football"],
  ["Hot take: tennis is the loneliest sport and the best teacher.", "Tennis"],
  ["Morning run done. 8km. Legs are filing a complaint.", "Athletics"],
  ["Our basketball court got new nets today. Small things.", "Basketball"],
  ["Table tennis ladder starts Friday. Bring your own bat.", "Table Tennis"],
  ["Still replaying Federer\u2019s 2017 Wimbledon run. Pure grace.", "Tennis"],
  ["Bolt\u2019s 9.58 still does not feel real.", "Athletics"],
  ["Nobody talks about how loud a rugby scrum sounds up close.", "Rugby"],
  ["Golf is a walk with extra steps, and I love it.", "Golf"],
  ["Volleyball at the beach after church. Best part of the week.", "Volleyball"],
];

const STORY_PHOTOS = [
  "/athletes/warsaw-poland-cristiano-ronaldo-reacts-after-scoring-his-team-second-goal-during-the-uefa.png",
  "/athletes/dallas-texas-giannis-antetokounmpo-of-the-milwaukee-bucks-hangs-on-the-rim-after-dunking.png",
  "/athletes/indianapolis-in-stephen-curry-of-the-golden-state-warriors-poses-for-a-photo-during-the-state.png",
  "/athletes/Zz3h1K8jQArT1Eo__20220605_RG_PB1_7372.png",
  "/athletes/rio-de-janeiro-brazil-usain-bolt-of-jamaica-celebrates-winning-the-mens-200m-final-on-day-13.png",
  "/athletes/new-york-ny-u-s-olympic-swimmer-michael-phelps-is-photographed-for-sports-illustrated-with-his.png",
  "/athletes/michael-phelps-with-his-28-olympic-medals-23-of-which-are-v0-lkc4i3lr6pgd1.png",
  "/athletes/kiev-ukraine-cristiano-ronaldo-of-real-madrid-lifts-the-uefa-champions-league-trophy-following.png",
];

const SD: [string, string, number, string, string, number, number][] = [
  ["The jersey my father never wore", "A story about a number, a borrowed pitch and a promise kept.", 0, "Dec 12", "Football", 212, 6],
  ["What the final whistle taught me", "On losing a match in the 90th minute and finding something else.", 1, "Dec 9", "Basketball", 148, 5],
  ["Why we kept playing in the rain", "A background story from the first Zoid street tournament.", 2, "Dec 3", "Table Tennis", 96, 4],
  ["Learning to serve at thirty", "Nobody tells you how long it takes to throw a ball straight up.", 3, "Nov 28", "Tennis", 77, 5],
  ["Lap nine, and why I didn\u2019t stop", "The race I finished last and remember best.", 0, "Nov 20", "Athletics", 131, 7],
  ["Three rounds with my uncle", "He taught me to box in a compound the size of a parking space.", 1, "Nov 14", "Boxing", 88, 6],
  ["The summer of the cracked bat", "Cricket, a neighbour, and a bat held together with tape.", 2, "Nov 6", "Cricket", 64, 4],
];

export const EMOJI_LIST = [
  "\u26bd",
  "\ud83c\udfc0",
  "\ud83c\udfbe",
  "\ud83c\udfd3",
  "\ud83c\udfc3",
  "\ud83e\udd4a",
  "\ud83c\udfcf",
  "\ud83c\udfc9",
  "\ud83c\udfc6",
  "\ud83d\udd25",
  "\ud83d\udc4f",
  "\ud83d\udcaa",
];

export function createInitialStore() {
  let N = 0;
  const REG: Record<number, FeedItem> = {};

  const mk = <T extends Omit<FeedItem, "id" | "liked" | "replies"> & { replies?: ReplyItem[] }>(
    o: T
  ): T & { id: number; liked: boolean; replies: ReplyItem[] } => {
    const item = {
      ...o,
      id: ++N,
      liked: false,
      replies: o.replies || [],
    } as T & { id: number; liked: boolean; replies: ReplyItem[] };
    REG[item.id] = item as unknown as FeedItem;
    return item;
  };

  const rp = (a: string, c: string, t: string, l: number, kids?: ReplyItem[]): ReplyItem =>
    mk({ k: "r" as const, a, c, t, l, replies: kids || [] });

  const NOTES: NoteItem[] = [
    mk({
      k: "n",
      a: "Amara Okafor",
      c: "#a6637f",
      t: "Our thoughts on the Super Eagles\u2019 midfield and the much-talked-about call-up from 3 (out of 23 available) players.",
      e: ["Match Notes", "Why the midfield finally clicks"] as [string, string],
      embedPhoto: "/athletes/England-v-Argentina-Semi-Final-FIFA-World-Cup-2026.png",
      l: 24,
      sp: "Football",
      replies: [
        rp("Tunde Bakare", "#6b8fa6", "Finally someone said it.", 6, [
          rp("Amara Okafor", "#a6637f", "Thank you! Been saying it all season.", 2),
        ]),
        rp("Ife Adeyemi", "#6ba68a", "The midfield is the whole story.", 3),
      ],
    }),
    mk({
      k: "n",
      a: "Tunde Bakare",
      c: "#6b8fa6",
      t: "Basketball in Lagos should just get its own league office at this point. Working title for a possible book: \u201cThe Court Is Ours\u201d.",
      l: 83,
      sp: "Basketball",
      replies: [rp("Ngozi Eze", "#8a6ba6", "I would read that book.", 9)],
    }),
    mk({
      k: "n",
      a: "Court Side",
      c: "#a69a6b",
      t: "An underrated sporting institution in Eket? The local pitch. World-class talent, and you never step foot near a stadium.",
      img: 1,
      photo: "/athletes/England-v-Argentina-Semi-Final-FIFA-World-Cup-2026.png",
      l: 12,
      sp: "Football",
    }),
    mk({
      k: "n",
      a: "Ngozi Eze",
      c: "#8a6ba6",
      t: "Happy holidays! Tennis camp starts on the 27th.",
      e: ["Tennis Weekly", "Serve and volley, explained"] as [string, string],
      embedPhoto: "/athletes/nadal.png",
      l: 2,
      sp: "Tennis",
    }),
    mk({
      k: "n",
      a: "Ife Adeyemi",
      c: "#6ba68a",
      t: "Table tennis at 6am before work. Nobody told me it was this hard on the calves.",
      img: 2,
      photo: "/athletes/san-francisco-california-stephen-curry-of-the-golden-state-warriors-shoots-a-three-point-shot.png",
      l: 41,
      sp: "Table Tennis",
    }),
    mk({
      k: "n",
      a: "Zoid Archives",
      c: "#b30d0d",
      t: "Keep it going. New story drops tomorrow: the boy who stitched his own jersey.",
      l: 159,
    }),
    mk({
      k: "n",
      a: "Eddy",
      c: "#6b3a52",
      t: "Building a home for sports stories. Tell me which game shaped you.",
      l: 37,
    }),
  ];

  EXTRA_NOTES.forEach((x, i) => {
    NOTES.push(
      mk({
        k: "n",
        a: MEM[i % 5].n,
        c: MEM[i % 5].c,
        t: x[0],
        sp: x[1],
        l: 5 + i * 7,
      })
    );
  });

  const STORIES: StoryItem[] = SD.map((d, i) =>
    mk({
      k: "s",
      t: d[0],
      s: d[1],
      a: MEM[d[2]].n,
      c: MEM[d[2]].c,
      d: d[3],
      cat: d[4],
      l: d[5],
      min: d[6],
      photo: STORY_PHOTOS[i % STORY_PHOTOS.length],
    })
  );

  STORIES.push(
    mk({
      k: "s",
      t: "Why I wanted a place for stories",
      s: "The idea behind Zoid Archives, in my own words.",
      a: "Eddy",
      c: "#6b3a52",
      d: "Oct 30",
      cat: "Rugby",
      l: 52,
      min: 3,
      photo: STORY_PHOTOS[7],
    })
  );

  // Signed-out placeholder only. Signed-in users always map their real
  // backend profile over this (see toUserState), so new accounts start
  // clean: no bio, no posts, no stories of their own.
  const initialUser: UserState = {
    name: "Eddy",
    tag: "@eddy",
    bio: "",
    cover: COVERS[0],
    avatar: null,
    joined: "Dec 2026",
    c: "#6b3a52",
  };

  return { nextId: N, REG, NOTES, STORIES, initialUser };
}

export function countReplies(o: { replies: ReplyItem[] }): number {
  return o.replies.reduce((n, r) => n + 1 + countReplies(r), 0);
}
