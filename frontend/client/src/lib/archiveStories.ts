export interface Comment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface ArchiveStory {
  id: string;
  title: string;
  author: string;
  location: string;
  year: string;
  category: string;
  kit?: string;
  pullQuote?: string;
  readTime: string;
  content: string;
  image?: string;
  likes: number;
  comments: Comment[];
  featured?: boolean;
  isUserSubmitted?: boolean;
}

export interface CoverPreset {
  label: string;
  url: string;
}

export const COVER_PRESETS: CoverPreset[] = [
  { label: "Usain Bolt — Berlin", url: "/athletes/berlin-usain-bolt-of-jamaica-celebrates-winning-the-gold-medal-in-the-mens-100-metres-final.png" },
  { label: "Lionel Messi — Argentina", url: "/athletes/buenos-aires-argentina-lionel-messi-of-argentina-celebrates-after-scoring-the-teams-third.webp" },
  { label: "Stephen Curry — Golden State", url: "/athletes/san-francisco-california-stephen-curry-of-the-golden-state-warriors-shoots-a-three-point-shot.png" },
  { label: "Giannis — Bucks Dunk", url: "/athletes/boston-massachusetts-giannis-antetokounmpo-of-the-milwaukee-bucks-dunks-and-scores-against.png" },
  { label: "Cristiano Ronaldo — UCL", url: "/athletes/kiev-ukraine-cristiano-ronaldo-of-real-madrid-lifts-the-uefa-champions-league-trophy-following.png" },
  { label: "Michael Phelps — Olympics", url: "/athletes/Michael-Phelps-celebrates-gold-medals-2016-Olympics.png" },
  { label: "Rafael Nadal — Roland Garros", url: "/athletes/nadal.png" },
  { label: "Usain Bolt — Rio 200m", url: "/athletes/rio-de-janeiro-brazil-usain-bolt-of-jamaica-celebrates-winning-the-mens-200m-final-on-day-13.png" },
];

export const ARCHIVE_CATEGORIES = [
  "ALL",
  "ZOID SPORTS",
  "ZOID TRACK",
  "ZOID COURT",
] as const;

export type ArchiveCategory = (typeof ARCHIVE_CATEGORIES)[number];

export interface ArchiveCategoryMeta {
  id: ArchiveCategory;
  code: string;
  label: string;
  description: string;
}

export const ARCHIVE_CATEGORY_META: ArchiveCategoryMeta[] = [
  {
    id: "ALL",
    code: "00 // INDEX",
    label: "ALL ARCHIVES",
    description: "Every story across field, track & court",
  },
  {
    id: "ZOID SPORTS",
    code: "01 // FIELD",
    label: "ZOID SPORTS",
    description: "Pitch & field games — football, turf & matchday",
  },
  {
    id: "ZOID TRACK",
    code: "02 // TRACK",
    label: "ZOID TRACK",
    description: "Track & athletics — sprints, relays & road runs",
  },
  {
    id: "ZOID COURT",
    code: "03 // COURT",
    label: "ZOID COURT",
    description: "Tennis, badminton, pickleball & court play",
  },
];

export const INITIAL_STORIES: ArchiveStory[] = [
  {
    id: "1",
    title: "The 1998 Samba Memory",
    author: "Tunde O.",
    location: "Surulere, Lagos",
    year: "1998",
    category: "ZOID SPORTS",
    kit: "Brazil 1998 Home Vintage",
    pullQuote: "The yellow of Brazil on that CRT screen — pure electricity in a crowded living room.",
    readTime: "3 min read",
    featured: true,
    content:
      "Watching Ronaldo on a CRT television in Surulere wearing this shirt changed how I saw football. It wasn't just a game; it was rhythm, flair, and unfiltered joy.\n\nEvery neighbor on our street squeezed into my uncle's parlor whenever Brazil played. When the power flickered, someone sprinted to fire up the generator before the second half kicked off. The yellow of Brazil on that screen — pure energy.\n\nI was 9 years old, wearing an oversized knockoff with the collar stretched out, and from that moment I knew I would collect authentic jerseys forever. Decades later, holding the real 1998 Nike template in my hands still brings back the hum of that living room.",
    image: "/athletes/buenos-aires-argentina-lionel-messi-of-argentina-celebrates-after-scoring-the-teams-third.webp",
    likes: 42,
    comments: [
      {
        id: "c1",
        author: "Emeka A.",
        text: "This hits different. I remember that exact World Cup — everyone in Surulere was wearing yellow.",
        createdAt: "2026-08-14",
      },
    ],
    isUserSubmitted: false,
  },
  {
    id: "2",
    title: "San Siro Under the Lights",
    author: "Chidi K.",
    location: "Milan / Abuja",
    year: "2010",
    category: "ZOID SPORTS",
    kit: "AC Milan Rossoneri Home",
    pullQuote: "The weight of the fabric, the stitched crest — modern kits rarely carry this kind of soul.",
    readTime: "4 min read",
    featured: true,
    content:
      "Sourcing an original Milan kit in pristine condition was my holy grail. Carrying this piece back home to Nigeria built my passion for jersey curation.\n\nI found it tucked away in a tiny vintage stall two blocks from Navigli, wrapped in tissue paper alongside old matchday programs. The seller didn't even realize how crisp the sponsor print still was.\n\nWhen I brought it back to Abuja, friends treated it like a museum artifact. The scent of the cotton, the faded woven crest, the black-and-red stripes catching the evening light — it all tells a story that mass-produced replicas just can't replicate.",
    image: "/athletes/kiev-ukraine-cristiano-ronaldo-of-real-madrid-lifts-the-uefa-champions-league-trophy-following.png",
    likes: 29,
    comments: [],
    isUserSubmitted: false,
  },
  {
    id: "3",
    title: "Street Culture & Sportswear",
    author: "Amina B.",
    location: "Lekki, Lagos",
    year: "2024",
    category: "ZOID SPORTS",
    kit: "Spain National Away",
    pullQuote: "In Lagos, a vintage jersey is everyday luxury — a badge of identity and cultural connection.",
    readTime: "3 min read",
    featured: true,
    content:
      "Football jerseys aren't just for the pitch anymore. In Lagos, they are our everyday luxury — a badge of identity, grit, and cultural connection.\n\nI pair my Spain kit with wide-leg cargos to the market, throw an oversized blazer over it for gallery openings in Victoria Island, and wear it to Sunday coffee with friends. People stop you on the street not to debate offside calls, but to ask about the collar cut and the year.\n\nThe jersey has become a language everyone speaks — bridging generations, neighborhoods, and aesthetics without saying a word.",
    image: "/athletes/berlin-usain-bolt-of-jamaica-celebrates-winning-the-gold-medal-in-the-mens-100-metres-final.png",
    likes: 58,
    comments: [
      {
        id: "c2",
        author: "Fatima L.",
        text: "Yes! Jerseys are culture now. Love this perspective.",
        createdAt: "2026-09-01",
      },
      {
        id: "c3",
        author: "Kola T.",
        text: "This is exactly why I love ZOID archives.",
        createdAt: "2026-09-10",
      },
    ],
    isUserSubmitted: false,
  },
  {
    id: "4",
    title: "Rain at Camp Nou, Echoes in Yaba",
    author: "Seyi M.",
    location: "Yaba, Lagos",
    year: "2015",
    category: "ZOID SPORTS",
    kit: "FC Barcelona Blaugrana",
    pullQuote: "We didn't have tickets to Barcelona, just a viewing center and ninety minutes of pure belief.",
    readTime: "4 min read",
    content:
      "May 2015. Rain hammering the corrugated roof of our favorite viewing center in Yaba. You could barely hear the commentary over the storm, only the roar of forty people whenever Messi touched the ball.\n\nI had saved three months of allowance to buy that Blaugrana shirt from a trusted plug in Balogun Market. By full-time, it was soaked with rain and celebration.\n\nWhenever I pull that jersey out of my wardrobe today, I don't just see stripes — I smell wet concrete, suya smoke, and the unmistakable electricity of a Champions League night in Lagos.",
    image: "/athletes/nadal.png",
    likes: 37,
    comments: [
      {
        id: "c4",
        author: "Dapo R.",
        text: "Viewing center nights in Yaba are undefeated.",
        createdAt: "2026-10-03",
      },
    ],
    isUserSubmitted: false,
  },
  {
    id: "5",
    title: "Sunday Five-Aside Rituals",
    author: "Ibrahim S.",
    location: "Wuse II, Abuja",
    year: "2023",
    category: "ZOID SPORTS",
    kit: "Inter Milan 25/26 Home",
    pullQuote: "No refs, no VAR — just bragging rights for the week and a clean kit under the floodlights.",
    readTime: "2 min read",
    content:
      "Every Sunday at 5 PM sharp, our group meets at the turf pitch behind Wuse II. The rule is unspoken: you don't show up in a plain gym tee. You bring character.\n\nSomeone arrives in a crisp Nerazzurri shirt, another in a 2006 Japan away, another in a retro Premier League classic. Before a single pass is played, there's ten minutes of kit inspection and friendly banter.\n\nFootball builds the community, but the shirts turn a casual kickabout into a weekly ritual we all look forward to.",
    image: "/athletes/boston-massachusetts-giannis-antetokounmpo-of-the-milwaukee-bucks-dunks-and-scores-against.png",
    likes: 24,
    comments: [],
    isUserSubmitted: false,
  },
  {
    id: "6",
    title: "Anfield Red & The First Paycheck",
    author: "Ngozi E.",
    location: "Port Harcourt, Nigeria",
    year: "2019",
    category: "ZOID SPORTS",
    kit: "Liverpool Home",
    pullQuote: "Buying my first authentic kit with my own money felt like signing a contract with my younger self.",
    readTime: "3 min read",
    content:
      "For years, I watched every Liverpool comeback wearing whatever red t-shirt I could find in my drawer. I promised myself that my very first paycheck after NYSC would go toward an authentic Anfield home shirt.\n\nWhen the package finally arrived in Port Harcourt, I didn't even wait to iron my work clothes — I put the jersey on immediately and wore it to dinner with my family.\n\nTo anyone else it's polyester and thread. To me, it's proof of patience, pride, and never walking alone.",
    image: "/athletes/warsaw-poland-cristiano-ronaldo-reacts-after-scoring-his-team-second-goal-during-the-uefa.png",
    likes: 51,
    comments: [
      {
        id: "c5",
        author: "Chukwuemeka N.",
        text: "First paycheck authentic kit is a rite of passage!",
        createdAt: "2026-11-12",
      },
    ],
    isUserSubmitted: false,
  },
  {
    id: "7",
    title: "Dawn Splits on the Surulere Oval",
    author: "Kelechi D.",
    location: "National Stadium, Lagos",
    year: "2025",
    category: "ZOID TRACK",
    kit: "ZOID Track Singlet & Tempo Shell",
    pullQuote: "Before Lagos wakes up, the red tartan holds every tenth of a second we're chasing.",
    readTime: "3 min read",
    featured: true,
    content:
      "5:45 AM at the Surulere track. The floodlights are fading into pale morning mist, and the only sound is spikes biting into worn tartan rubber.\n\nOur 4x400m crew meets three mornings a week before traffic locks down the city. Track culture doesn't get the same noise as Saturday football, yet the discipline is unmatched — split times, breathing cadences, and lightweight fabric that disappears at full stride.\n\nWhen you cross the line on the final rep, lungs burning and legs heavy, you understand why track gear is built around pure motion.",
    image: "/athletes/Michael-Phelps-celebrates-gold-medals-2016-Olympics.png",
    likes: 34,
    comments: [
      {
        id: "c6",
        author: "Tobi A.",
        text: "Those 6 AM 400m repeats in Surulere build real character.",
        createdAt: "2026-11-28",
      },
    ],
    isUserSubmitted: false,
  },
  {
    id: "8",
    title: "Floodlights on the Ikoyi Courts",
    author: "Zainab M.",
    location: "Ikoyi, Lagos",
    year: "2026",
    category: "ZOID COURT",
    kit: "Japan 26 Heritage Court Top",
    pullQuote: "Whether it's tennis, badminton, or pickleball — the court rewards footwork, poise, and clean lines.",
    readTime: "3 min read",
    content:
      "Friday evenings in Ikoyi belong to the courts. One side is running crisp baseline rallies in tennis; two lanes over, a fast-paced pickleball doubles match is drawing a crowd, while badminton shuttles slice through the warm night air.\n\nCourt sports carry their own visual grammar — sharp collars, breathable mesh, and movement that pivots in a heartbeat. Off the court, those exact silhouettes translate effortlessly into Lagos nightlife.\n\nEvery match ends with cold water, racket bags slung over shoulders, and the next rematch already booked.",
    image: "/athletes/san-francisco-california-stephen-curry-of-the-golden-state-warriors-shoots-a-three-point-shot.png",
    likes: 41,
    comments: [
      {
        id: "c7",
        author: "Femi O.",
        text: "Pickleball and tennis nights in Ikoyi have taken over!",
        createdAt: "2026-12-02",
      },
    ],
    isUserSubmitted: false,
  },
  {
    id: "9",
    title: "Why I Stopped Ironing Matchday Shirts",
    author: "Dapo R.",
    location: "Ikeja, Lagos",
    year: "2022",
    category: "ZOID SPORTS",
    pullQuote: "Every crease in an old match shirt is a timeline of where you wore it and who you celebrated with.",
    readTime: "2 min read",
    content:
      "For years I treated my vintage kits like museum glass — steamed, bagged, barely touched. Then one rainy Saturday in Ikeja I pulled a 2002 shirt straight off the hanger for a 7-a-side tournament.\n\nBy full-time it was mud-flecked and soaked, and I realized jerseys were never meant to sit in plastic sleeves. They were built to breathe, stretch, and collect stories.",
    likes: 63,
    comments: [
      {
        id: "c8",
        author: "Seyi M.",
        text: "Wear your kits! Best mindset.",
        createdAt: "2026-12-04",
      },
    ],
    isUserSubmitted: false,
  },
  {
    id: "10",
    title: "The Last 100m Is Pure Silence",
    author: "Temi A.",
    location: "Yaba, Lagos",
    year: "2025",
    category: "ZOID TRACK",
    pullQuote: "You hear the crowd on the backstretch, then the final straightaway turns into just your heartbeat and the lane lines.",
    readTime: "2 min read",
    content:
      "People think sprinting is all noise and explosive starts. Ask anyone who has run a 400m anchor leg: the final hundred meters is the quietest place on earth.\n\nYour shoulders drop, your form fights to hold together, and all you see is the red track surface rushing beneath your spikes. Track teaches patience disguised as speed.",
    likes: 38,
    comments: [],
    isUserSubmitted: false,
  },
  {
    id: "11",
    title: "Badminton at Dawn, Pickleball at Dusk",
    author: "Chisom U.",
    location: "Victoria Island, Lagos",
    year: "2026",
    category: "ZOID COURT",
    pullQuote: "Two rackets in the trunk of my car — because you never know which court has an open net.",
    readTime: "2 min read",
    content:
      "Saturday starts at 7 AM inside an indoor badminton hall where the shuttlecock snaps like a whip. By 6 PM we're outdoors under LED floodlights playing fast-handed pickleball doubles.\n\nDifferent paces, same obsession with angles, reflexes, and clean footwork.",
    likes: 47,
    comments: [
      {
        id: "c9",
        author: "Zainab M.",
        text: "The two-racket trunk lifestyle is so real.",
        createdAt: "2026-12-05",
      },
    ],
    isUserSubmitted: false,
  },
  {
    id: "12",
    title: "Third Mainland Bridge 10K Club",
    author: "Bola F.",
    location: "Lagos Island",
    year: "2024",
    category: "ZOID TRACK",
    kit: "ZOID Featherweight Runner Tee",
    pullQuote: "Sun rising over the lagoon while forty runners hold the exact same pace.",
    readTime: "3 min read",
    content:
      "Nothing compares to catching first light over the lagoon at kilometer six. Our Saturday morning run club started with four friends and a stopwatch; now thirty people show up in matching breathable tops before the city traffic even stirs.\n\nAfter the cooldown stretch, everyone grabs fruit and trades split times like trading cards.",
    image: "/athletes/berlin-usain-bolt-of-jamaica-celebrates-winning-the-gold-medal-in-the-mens-100-metres-final.png",
    likes: 54,
    comments: [],
    isUserSubmitted: false,
  },
  {
    id: "13",
    title: "Deuce Point Under the Rain",
    author: "Kola T.",
    location: "Ikoyi Club, Lagos",
    year: "2023",
    category: "ZOID COURT",
    pullQuote: "Nobody leaves a third-set tiebreak just because a drizzle starts.",
    readTime: "2 min read",
    content:
      "We were tied 6-6 in the deciding set when the clouds opened up. The baseline turned slick, the felt on the tennis balls got heavy, and every rally became a test of nerve.\n\nWe finished the tiebreak soaked to the bone, laughing at the net. That's court culture.",
    likes: 31,
    comments: [],
    isUserSubmitted: false,
  },
];

export function estimateReadTime(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.ceil(words / 180));
  return `${mins} min read`;
}
