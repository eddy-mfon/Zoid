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
  image: string;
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
  { label: "Brazil 1998 Home", url: "/jerseys/National/Brazil 1998 home vintage jersey.jpg" },
  { label: "AC Milan 25/26", url: "/manus-storage/ac-milan-2526_b917ea29.jpg" },
  { label: "ZOID Lagos Story", url: "/manus-storage/zoid-story_425b40db.jpg" },
  { label: "Barcelona Heritage", url: "/manus-storage/barcelona_9a244f02.jpg" },
  { label: "Inter Milan 25/26", url: "/manus-storage/inter-milan-2526_65e7cadc.jpg" },
  { label: "Liverpool 25/26", url: "/manus-storage/liverpool-2526_78e5ffc7.jpg" },
  { label: "Spain National", url: "/jerseys/National/Spain national.jpg" },
  { label: "Japan 26 WC", url: "/jerseys/National/Japan 26 WCC.jpg" },
];

export const ARCHIVE_CATEGORIES = [
  "ALL",
  "MATCH DAY",
  "COLLECTOR STORY",
  "COMMUNITY",
  "HERITAGE",
  "STREET CULTURE",
] as const;

export const INITIAL_STORIES: ArchiveStory[] = [
  {
    id: "1",
    title: "The 1998 Samba Memory",
    author: "Tunde O.",
    location: "Surulere, Lagos",
    year: "1998",
    category: "MATCH DAY",
    kit: "Brazil 1998 Home Vintage",
    pullQuote: "The yellow of Brazil on that CRT screen — pure electricity in a crowded living room.",
    readTime: "3 min read",
    featured: true,
    content:
      "Watching Ronaldo on a CRT television in Surulere wearing this shirt changed how I saw football. It wasn't just a game; it was rhythm, flair, and unfiltered joy.\n\nEvery neighbor on our street squeezed into my uncle's parlor whenever Brazil played. When the power flickered, someone sprinted to fire up the generator before the second half kicked off. The yellow of Brazil on that screen — pure energy.\n\nI was 9 years old, wearing an oversized knockoff with the collar stretched out, and from that moment I knew I would collect authentic jerseys forever. Decades later, holding the real 1998 Nike template in my hands still brings back the hum of that living room.",
    image: "/jerseys/National/Brazil 1998 home vintage jersey.jpg",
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
    category: "COLLECTOR STORY",
    kit: "AC Milan Rossoneri Home",
    pullQuote: "The weight of the fabric, the stitched crest — modern kits rarely carry this kind of soul.",
    readTime: "4 min read",
    featured: true,
    content:
      "Sourcing an original Milan kit in pristine condition was my holy grail. Carrying this piece back home to Nigeria built my passion for jersey curation.\n\nI found it tucked away in a tiny vintage stall two blocks from Navigli, wrapped in tissue paper alongside old matchday programs. The seller didn't even realize how crisp the sponsor print still was.\n\nWhen I brought it back to Abuja, friends treated it like a museum artifact. The scent of the cotton, the faded woven crest, the black-and-red stripes catching the evening light — it all tells a story that mass-produced replicas just can't replicate.",
    image: "/manus-storage/ac-milan-2526_b917ea29.jpg",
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
    category: "STREET CULTURE",
    kit: "Spain National Away",
    pullQuote: "In Lagos, a vintage jersey is everyday luxury — a badge of identity and cultural connection.",
    readTime: "3 min read",
    featured: true,
    content:
      "Football jerseys aren't just for the pitch anymore. In Lagos, they are our everyday luxury — a badge of identity, grit, and cultural connection.\n\nI pair my Spain kit with wide-leg cargos to the market, throw an oversized blazer over it for gallery openings in Victoria Island, and wear it to Sunday coffee with friends. People stop you on the street not to debate offside calls, but to ask about the collar cut and the year.\n\nThe jersey has become a language everyone speaks — bridging generations, neighborhoods, and aesthetics without saying a word.",
    image: "/manus-storage/zoid-story_425b40db.jpg",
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
    category: "HERITAGE",
    kit: "FC Barcelona Blaugrana",
    pullQuote: "We didn't have tickets to Barcelona, just a viewing center and ninety minutes of pure belief.",
    readTime: "4 min read",
    content:
      "May 2015. Rain hammering the corrugated roof of our favorite viewing center in Yaba. You could barely hear the commentary over the storm, only the roar of forty people whenever Messi touched the ball.\n\nI had saved three months of allowance to buy that Blaugrana shirt from a trusted plug in Balogun Market. By full-time, it was soaked with rain and celebration.\n\nWhenever I pull that jersey out of my wardrobe today, I don't just see stripes — I smell wet concrete, suya smoke, and the unmistakable electricity of a Champions League night in Lagos.",
    image: "/manus-storage/barcelona_9a244f02.jpg",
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
    category: "COMMUNITY",
    kit: "Inter Milan 25/26 Home",
    pullQuote: "No refs, no VAR — just bragging rights for the week and a clean kit under the floodlights.",
    readTime: "2 min read",
    content:
      "Every Sunday at 5 PM sharp, our group meets at the turf pitch behind Wuse II. The rule is unspoken: you don't show up in a plain gym tee. You bring character.\n\nSomeone arrives in a crisp Nerazzurri shirt, another in a 2006 Japan away, another in a retro Premier League classic. Before a single pass is played, there's ten minutes of kit inspection and friendly banter.\n\nFootball builds the community, but the shirts turn a casual kickabout into a weekly ritual we all look forward to.",
    image: "/manus-storage/inter-milan-2526_65e7cadc.jpg",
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
    category: "COLLECTOR STORY",
    kit: "Liverpool Home",
    pullQuote: "Buying my first authentic kit with my own money felt like signing a contract with my younger self.",
    readTime: "3 min read",
    content:
      "For years, I watched every Liverpool comeback wearing whatever red t-shirt I could find in my drawer. I promised myself that my very first paycheck after NYSC would go toward an authentic Anfield home shirt.\n\nWhen the package finally arrived in Port Harcourt, I didn't even wait to iron my work clothes — I put the jersey on immediately and wore it to dinner with my family.\n\nTo anyone else it's polyester and thread. To me, it's proof of patience, pride, and never walking alone.",
    image: "/manus-storage/liverpool-2526_78e5ffc7.jpg",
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
];

export function estimateReadTime(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.ceil(words / 180));
  return `${mins} min read`;
}
