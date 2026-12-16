import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import {
  Bookmark,
  BookOpen,
  Calendar,
  Home,
  LogOut,
  Mail,
  Moon,
  Search,
  Sun,
  User,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";

export interface NavbarProps {
  scrolled?: boolean;
  onOpenSearch?: () => void;
}

const NAV_ITEMS = [
  {
    label: "Community",
    href: "/",
    icon: Home,
    match: (loc: string) => loc === "/" || loc === "/community",
  },
  {
    label: "Archives",
    href: "/archives",
    icon: BookOpen,
    match: (loc: string) => loc.startsWith("/archives"),
  },
  {
    label: "Events",
    href: "/events",
    icon: Calendar,
    match: (loc: string) => loc.startsWith("/events"),
  },
  {
    label: "Connect",
    href: "/connect",
    icon: Mail,
    match: (loc: string) => loc.startsWith("/connect"),
  },
];

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

function getSavedCount(): number {
  try {
    const s = JSON.parse(localStorage.getItem("zoid_archive_bookmarks_v1") || "[]");
    const p = JSON.parse(localStorage.getItem("zoid_community_bookmarks_v1") || "[]");
    return (Array.isArray(s) ? s.length : 0) + (Array.isArray(p) ? p.length : 0);
  } catch {
    return 0;
  }
}

export default function Navbar({
  scrolled: externalScrolled,
  onOpenSearch,
}: NavbarProps = {}) {
  const [location, setLocation] = useLocation();
  const [internalScrolled, setInternalScrolled] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [savedCount, setSavedCount] = useState(getSavedCount);
  const { user, isLoggedIn, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    if (externalScrolled !== undefined) return;
    const handleScroll = () => setInternalScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [externalScrolled]);

  useEffect(() => {
    const sync = () => setSavedCount(getSavedCount());
    window.addEventListener("zoid:bookmarks-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("zoid:bookmarks-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    setProfileMenuOpen(false);
    setSavedCount(getSavedCount());
  }, [location]);

  const isScrolled = externalScrolled ?? internalScrolled;

  const handleSearch = () => {
    if (onOpenSearch) {
      onOpenSearch();
    } else {
      window.dispatchEvent(new CustomEvent("zoid:open-search"));
    }
  };

  const handleSaved = () => {
    window.dispatchEvent(new CustomEvent("zoid:open-saved"));
  };

  return (
    <>
      {/* Top Navbar */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 h-12 md:h-14 border-b border-[var(--z-border)] backdrop-blur-md transition-colors duration-200 ${
          isScrolled ? "shadow-sm" : ""
        }`}
        style={{ backgroundColor: "var(--z-nav)" }}
      >
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-3.5 sm:px-6 lg:px-6">
          {/* Left: Brand */}
          <div className="flex items-center">
            <Link
              href="/"
              aria-label="ZOID home"
              className="group inline-flex items-center gap-1.5 text-[var(--z-ink)] no-underline select-none"
            >
              <img
                src="/zoid-logo.svg"
                alt="ZOID"
                className="h-3.5 w-3.5 sm:h-4 sm:w-4 object-contain drop-shadow-[2px_0_0_rgba(179,13,13,0.45)] transition-transform duration-200 group-hover:scale-105"
              />
              <span
                className="text-[15px] sm:text-base tracking-[0.12em] text-[var(--z-ink)] uppercase leading-none"
                style={{ fontFamily: "Anton, Impact, sans-serif" }}
              >
                zoid
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--z-red)]" />
            </Link>
          </div>

          {/* Right: Search, Theme Toggle, Saved Icon, Account Icon */}
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={handleSearch}
              aria-label="Search ZOID"
              className="flex h-7.5 w-7.5 sm:h-8 sm:w-8 items-center justify-center rounded-full border border-[var(--z-border)] bg-[var(--z-surface-alt)] text-[var(--z-ink)] transition-colors duration-200 hover:border-[var(--z-red-border)] hover:text-[var(--z-red)] active:scale-95"
            >
              <Search size={13} />
            </button>

            {toggleTheme && (
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
                className="flex h-7.5 w-7.5 sm:h-8 sm:w-8 items-center justify-center rounded-full border border-[var(--z-border)] bg-[var(--z-surface-alt)] text-[var(--z-ink)] transition-colors duration-200 hover:border-[var(--z-red-border)] hover:text-[var(--z-red)] active:scale-95"
              >
                {theme === "light" ? <Moon size={13} /> : <Sun size={13} />}
              </button>
            )}

            <button
              type="button"
              onClick={handleSaved}
              aria-label="View saved stories"
              className="relative flex h-7.5 w-7.5 sm:h-8 sm:w-8 items-center justify-center rounded-full border border-[var(--z-border)] bg-[var(--z-surface-alt)] text-[var(--z-ink)] transition-colors duration-200 hover:border-[var(--z-red-border)] hover:text-[var(--z-red)] active:scale-95"
            >
              <Bookmark size={13} />
              {savedCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-[var(--z-red)] px-1 text-[8px] font-bold text-white">
                  {savedCount}
                </span>
              )}
            </button>

            <div className="relative">
              {isLoggedIn && user ? (
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((v) => !v)}
                  aria-label="Account menu"
                  className="flex h-7.5 w-7.5 sm:h-8 sm:w-8 items-center justify-center rounded-full border border-[var(--z-red)] bg-[var(--z-red)] text-[10px] font-bold text-white transition-transform active:scale-95"
                >
                  {getInitials(user.name)}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setLocation("/auth")}
                  aria-label="Sign in or create account"
                  className="flex h-7.5 w-7.5 sm:h-8 sm:w-8 items-center justify-center rounded-full border border-[var(--z-border)] bg-[var(--z-surface-alt)] text-[var(--z-ink)] transition-colors duration-200 hover:border-[var(--z-red)] hover:text-[var(--z-red)] active:scale-95"
                >
                  <User size={13} />
                </button>
              )}

              {profileMenuOpen && isLoggedIn && user && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[var(--z-border)] bg-[var(--z-surface)] p-3 shadow-2xl">
                  <div className="border-b border-[var(--z-border)] pb-2.5">
                    <p className="truncate text-sm font-semibold text-[var(--z-ink)]">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-[var(--z-muted)]">
                      {user.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setProfileMenuOpen(false);
                    }}
                    className="mt-2 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-[var(--z-ink)] transition-colors hover:bg-[var(--z-surface-alt)] hover:text-[var(--z-red)]"
                  >
                    <LogOut size={14} />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--z-border)] backdrop-blur-xl md:hidden pb-[env(safe-area-inset-bottom)]"
        style={{ backgroundColor: "var(--z-nav)" }}
      >
        <div className="grid h-12 grid-cols-4 items-center gap-1 px-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.match(location);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-lg py-1 text-[9px] font-medium tracking-tight transition-colors select-none active:scale-95 ${
                  active
                    ? "bg-[var(--z-red-soft)] font-semibold text-[var(--z-red)]"
                    : "text-[var(--z-muted)]"
                }`}
              >
                <Icon size={15} strokeWidth={active ? 2.2 : 1.8} />
                <span className="leading-none">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
