export interface CommunityComment {
  id: string;
  author: string;
  role: string;
  text: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  author: string;
  handle: string;
  role: string;
  verified?: boolean;
  avatarInitials: string;
  avatarColor?: string;
  timeAgo: string;
  category: "Home" | "Discussions" | "Explore";
  content: string;
  hashtags: string[];
  image?: string;
  likes: number;
  reposts: number;
  comments: CommunityComment[];
  isUserCreated?: boolean;
}

export interface TrendingTopic {
  tag: string;
  postsCount: string;
  category: string;
}

export interface CommunityMember {
  id: string;
  name: string;
  handle: string;
  role: string;
  location: string;
  points: string;
  verified: boolean;
  specialty: string;
  bio: string;
}

export interface CommunityEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  division: "ZOID TRACK" | "ZOID SPORTS" | "ZOID COURT";
  spotsLeft: number;
  description: string;
  image: string;
}

export const COMMUNITY_IMAGE_PRESETS = [
  { label: "Usain Bolt", url: "/athletes/berlin-usain-bolt-of-jamaica-celebrates-winning-the-gold-medal-in-the-mens-100-metres-final.png" },
  { label: "Lionel Messi", url: "/athletes/buenos-aires-argentina-lionel-messi-of-argentina-celebrates-after-scoring-the-teams-third.webp" },
  { label: "Stephen Curry", url: "/athletes/san-francisco-california-stephen-curry-of-the-golden-state-warriors-shoots-a-three-point-shot.png" },
  { label: "Giannis Dunk", url: "/athletes/boston-massachusetts-giannis-antetokounmpo-of-the-milwaukee-bucks-dunks-and-scores-against.png" },
  { label: "Michael Phelps", url: "/athletes/Michael-Phelps-celebrates-gold-medals-2016-Olympics.png" },
  { label: "Rafael Nadal", url: "/athletes/nadal.png" },
];

export const TRENDING_TOPICS: TrendingTopic[] = [
  { tag: "#TrainingTips", postsCount: "12.4k posts", category: "Performance" },
  { tag: "#AthleteMindset", postsCount: "8.7k posts", category: "Culture" },
  { tag: "#ZoidCommunity", postsCount: "6.1k posts", category: "ZOID" },
  { tag: "#TrackAndField", postsCount: "5.9k posts", category: "Track" },
  { tag: "#FitnessJourney", postsCount: "4.3k posts", category: "Lifestyle" },
];

export const TOP_MEMBERS: CommunityMember[] = [
  {
    id: "m1",
    name: "Tobi Amusan",
    handle: "@tobi_hurdles",
    role: "World Champion • Hurdles",
    location: "Lagos / Ogun",
    points: "98.7k pts",
    verified: true,
    specialty: "100m Hurdles",
    bio: "Chasing precision over every barrier. Sharing race-week prep & recovery routines.",
  },
  {
    id: "m2",
    name: "Blessing Okagbare",
    handle: "@blessing_sprint",
    role: "Sprint & Long Jump",
    location: "Sapele / Lagos",
    points: "82.4k pts",
    verified: true,
    specialty: "100m / Long Jump",
    bio: "Building the next generation of Nigerian track & field athletes.",
  },
  {
    id: "m3",
    name: "Ezekiel Nathaniel",
    handle: "@ezekiel_400mh",
    role: "400m Hurdles",
    location: "Bauchi / Lagos",
    points: "74.1k pts",
    verified: true,
    specialty: "400m Hurdles",
    bio: "Stride rhythm, late-race grit, and archival kit collector.",
  },
  {
    id: "m4",
    name: "Amaka Okafor",
    handle: "@amaka_track",
    role: "Sprinter • ZOID Collective",
    location: "Victoria Island, Lagos",
    points: "61.5k pts",
    verified: true,
    specialty: "200m / Relays",
    bio: "6AM block starts at Teslim Balogun Stadium. Never skip warmups.",
  },
  {
    id: "m5",
    name: "Daniel Mensah",
    handle: "@mensah_fc",
    role: "Midfielder & Kit Archivist",
    location: "Accra / Lagos",
    points: "54.2k pts",
    verified: true,
    specialty: "Football & Heritage Kits",
    bio: "Documenting West African grassroots football and matchday culture.",
  },
];

export const INITIAL_POSTS: CommunityPost[] = [
  {
    id: "p1",
    author: "Amaka Okafor",
    handle: "@amaka_track",
    role: "Athlete",
    verified: true,
    avatarInitials: "AO",
    avatarColor: "#b30d0d",
    timeAgo: "2h ago",
    category: "Home",
    content:
      "The grind never stops. Another day, another opportunity to be better. 💪\nWhat's your training routine this week? Drop your split times or mileage below. #TrainingTips #TrackAndField",
    hashtags: ["#TrainingTips", "#TrackAndField", "#ZoidCommunity"],
    image: "/athletes/berlin-usain-bolt-of-jamaica-celebrates-winning-the-gold-medal-in-the-mens-100-metres-final.png",
    likes: 842,
    reposts: 64,
    comments: [
      {
        id: "pc1",
        author: "Ezekiel Nathaniel",
        role: "400m Hurdles",
        text: "3x200m at 90% with 3 min walk recovery today. Legs are talking already!",
        createdAt: "1h ago",
      },
      {
        id: "pc2",
        author: "Tunde O.",
        role: "Runner",
        text: "Lekki bridge 10k tempo at 6AM. See you on Saturday!",
        createdAt: "45m ago",
      },
    ],
  },
  {
    id: "p2",
    author: "Daniel Mensah",
    handle: "@mensah_fc",
    role: "Athlete",
    verified: true,
    avatarInitials: "DM",
    avatarColor: "#262626",
    timeAgo: "1d ago",
    category: "Home",
    content:
      "Proud to be part of the Zoid community! Let's keep pushing together. 🙌\nNothing beats Sunday 7-a-side under floodlights with the squad. #ZoidCommunity #AthleteMindset",
    hashtags: ["#ZoidCommunity", "#AthleteMindset"],
    image: "/athletes/buenos-aires-argentina-lionel-messi-of-argentina-celebrates-after-scoring-the-teams-third.webp",
    likes: 1204,
    reposts: 92,
    comments: [
      {
        id: "pc3",
        author: "Chidi K.",
        role: "Collector",
        text: "That kit stitch detail is unreal. Pure Lagos grit.",
        createdAt: "18h ago",
      },
    ],
  },
  {
    id: "p3",
    author: "Tobi Amusan",
    handle: "@tobi_hurdles",
    role: "World Champion",
    verified: true,
    avatarInitials: "TA",
    avatarColor: "#b30d0d",
    timeAgo: "1d ago",
    category: "Discussions",
    content:
      "Quick discussion for the sprinters & hurdlers here: How do you manage pre-race nerves when stepping onto the blocks for a major final? Breathwork, music, or complete silence? #AthleteMindset #TrackAndField",
    hashtags: ["#AthleteMindset", "#TrackAndField"],
    likes: 1680,
    reposts: 215,
    comments: [
      {
        id: "pc4",
        author: "Blessing Okagbare",
        role: "Sprint Legend",
        text: "Trust the reps you put in during winter. Once you're in the blocks, let muscle memory take over.",
        createdAt: "20h ago",
      },
    ],
  },
  {
    id: "p4",
    author: "Chidi K.",
    handle: "@chidi_archives",
    role: "Kit Historian",
    verified: false,
    avatarInitials: "CK",
    avatarColor: "#1f1f1f",
    timeAgo: "2d ago",
    category: "Explore",
    content:
      "Pulled the 1998 Brazil Home out of the vault for tonight's archive shoot. Heavyweight jacquard weave still hits harder than modern ultra-light templates. Agree or disagree? #FitnessJourney #ZoidCommunity",
    hashtags: ["#FitnessJourney", "#ZoidCommunity"],
    image: "/athletes/san-francisco-california-stephen-curry-of-the-golden-state-warriors-shoots-a-three-point-shot.png",
    likes: 539,
    reposts: 41,
    comments: [],
  },
];

export const COMMUNITY_EVENTS: CommunityEvent[] = [
  {
    id: "ev1",
    title: "ZOID Dawn Track Session — 5K & Sprint Relays",
    date: "Saturday, Dec 20, 2026",
    time: "06:30 AM WAT",
    location: "Teslim Balogun Stadium, Surulere, Lagos",
    division: "ZOID TRACK",
    spotsLeft: 14,
    description:
      "Open community track morning with paced 5K groups, 4x100m mixed relays, and post-session hydration.",
    image: "/athletes/berlin-usain-bolt-of-jamaica-celebrates-winning-the-gold-medal-in-the-mens-100-metres-final.png",
  },
  {
    id: "ev2",
    title: "Lagos Night 7-a-Side & Kit Swap",
    date: "Friday, Dec 26, 2026",
    time: "07:00 PM WAT",
    location: "Landmark Turf Arena, Victoria Island",
    division: "ZOID SPORTS",
    spotsLeft: 8,
    description:
      "Floodlit knockout tournament followed by an open vintage jersey showcase & swap table.",
    image: "/athletes/kiev-ukraine-cristiano-ronaldo-of-real-madrid-lifts-the-uefa-champions-league-trophy-following.png",
  },
  {
    id: "ev3",
    title: "ZOID Court Open: Floodlight Doubles",
    date: "Sunday, Jan 4, 2027",
    time: "05:00 PM WAT",
    location: "Ikoyi Club Courts, Lagos",
    division: "ZOID COURT",
    spotsLeft: 6,
    description:
      "Fast-format doubles ladder for tennis and pickleball players. All skill levels welcome.",
    image: "/athletes/nadal.png",
  },
];
