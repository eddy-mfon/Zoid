import { useLocation } from "wouter";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Home,
  Mail,
  PenLine,
  Users,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export type SidebarItemId =
  | "Home"
  | "People"
  | "Archives"
  | "Events"
  | "Connect";

interface AppSidebarProps {
  activeItem: SidebarItemId;
  onSelectCommunityTab?: (tab: "Home" | "People" | "Events") => void;
  onCreatePost?: () => void;
}

const SIDEBAR_ITEMS: {
  id: SidebarItemId;
  label: string;
  icon: typeof Home;
  href?: string;
}[] = [
  { id: "Home", label: "Home", icon: Home, href: "/" },
  { id: "People", label: "People", icon: Users },
  { id: "Archives", label: "Archives", icon: BookOpen, href: "/archives" },
  { id: "Events", label: "Events", icon: Calendar, href: "/events" },
  { id: "Connect", label: "Connect", icon: Mail, href: "/connect" },
];

export default function AppSidebar({
  activeItem,
  onSelectCommunityTab,
  onCreatePost,
}: AppSidebarProps) {
  const [, setLocation] = useLocation();
  const { user, isLoggedIn } = useAuth();

  const handleNavClick = (item: (typeof SIDEBAR_ITEMS)[number]) => {
    if (item.id === "Archives" || item.id === "Connect") {
      setLocation(item.href!);
      return;
    }
    if (item.id === "Events" && !onSelectCommunityTab) {
      setLocation("/events");
      return;
    }
    if (onSelectCommunityTab) {
      onSelectCommunityTab(item.id as "Home" | "People" | "Events");
    } else {
      setLocation(item.id === "Home" ? "/" : "/?tab=" + item.id.toLowerCase());
    }
  };

  return (
    <aside className="hidden lg:flex lg:h-full lg:flex-col lg:justify-between lg:overflow-y-auto no-scrollbar lg:py-6">
      <div className="space-y-5">
        <div className="rounded-xl border border-[var(--z-border)] border-l-3 border-l-[var(--z-red)] bg-[var(--z-surface)]/80 p-3.5 shadow-sm">
          <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.18em] text-[var(--z-red)] uppercase">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--z-red)]" />
            <span>The ZOID Community</span>
          </div>
          <h1
            className="mt-1.5 text-[28px] leading-[1.02] tracking-[0.02em] text-[var(--z-ink)] uppercase"
            style={{ fontFamily: "Anton, Impact, sans-serif" }}
          >
            Together
            <br />
            Stronger
          </h1>
          <p className="mt-2 text-[12px] leading-relaxed text-[var(--z-muted)]">
            Connect, share, and be part of a community that lives and breathes
            athletics.
          </p>

          <button
            type="button"
            onClick={() => {
              if (onCreatePost) {
                onCreatePost();
              } else {
                setLocation("/");
              }
            }}
            className="group zoid-underline-hover mt-3 inline-flex items-center justify-center gap-1.5 rounded-full border border-[var(--z-red)] bg-[var(--z-red)] px-3.5 py-1.5 text-[10.5px] font-bold tracking-wider text-white uppercase shadow-sm transition-all duration-150 hover:bg-[var(--z-red-hover)] active:scale-95"
          >
            <PenLine
              size={12}
              className="transition-transform group-hover:-rotate-6"
            />
            <span>Create Post</span>
          </button>
        </div>

        {/* Vertical Navigation */}
        <nav
          className="space-y-1.5 border-t border-[var(--z-border)] pt-4"
          aria-label="Primary sidebar navigation"
        >
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeItem === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item)}
                aria-current={active ? "page" : undefined}
                className={`group flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-[13px] font-medium transition-all duration-150 active:scale-[0.97] ${
                  active
                    ? "border-[var(--z-red)] bg-[var(--z-red)] text-white shadow-sm ring-2 ring-[var(--z-red)]/25"
                    : "border-transparent text-[var(--z-muted)] hover:border-[var(--z-border)] hover:bg-[var(--z-surface-alt)] hover:text-[var(--z-ink)]"
                }`}
              >
                <Icon
                  size={15}
                  className={
                    active
                      ? "text-white"
                      : "text-[var(--z-muted)] transition-colors group-hover:text-[var(--z-red)]"
                  }
                />
                <span className="flex-1 text-left">{item.label}</span>
                {active && (
                  <span className="h-1.5 w-1.5 rounded-full bg-white/90" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Join the Movement Promo Card */}
        <div className="group relative overflow-hidden rounded-xl border border-[var(--z-red-border)] bg-[#151314] p-4 text-white shadow-sm">
          <img
            src="/athletes/berlin-usain-bolt-of-jamaica-celebrates-winning-the-gold-medal-in-the-mens-100-metres-final.png"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-35 transition-transform duration-500 group-hover:scale-105"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0d0c0c] via-[#0d0c0c]/80 to-[#b30d0d]/35"
          />
          <div className="relative z-10">
            <h2
              className="text-lg tracking-[0.03em] text-white uppercase"
              style={{ fontFamily: "Anton, Impact, sans-serif" }}
            >
              {isLoggedIn
                ? `Welcome, ${user?.name?.split(" ")[0]}`
                : "Join the Movement"}
            </h2>
            <p className="mt-1 text-xs text-[#d8d5cf]">
              {isLoggedIn
                ? "Your ZOID community pass is active."
                : "Be part of something bigger."}
            </p>
            {!isLoggedIn ? (
              <button
                type="button"
                onClick={() => setLocation("/auth?mode=signup")}
                className="zoid-underline-hover mt-3 inline-flex items-center gap-1.5 rounded-full border border-[var(--z-red)] bg-[var(--z-red)] px-3.5 py-1.5 text-[10.5px] font-bold tracking-wider text-white uppercase transition-colors hover:bg-[var(--z-red-hover)] active:scale-95"
              >
                <span>Create Account</span>
                <ArrowRight size={12} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  onSelectCommunityTab
                    ? onSelectCommunityTab("Events")
                    : setLocation("/events")
                }
                className="zoid-underline-hover mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-3.5 py-1.5 text-[10.5px] font-bold tracking-wider text-white uppercase transition-colors hover:border-[var(--z-red)] active:scale-95"
              >
                <span>View Events</span>
                <ArrowRight size={12} />
              </button>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
