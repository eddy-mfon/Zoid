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
        className={`fixed top-0 left-0 right-0 z-40 h-16 border-b border-[var(--z-border)] backdrop-blur-md transition-colors duration-200 ${
          isScrolled ? "shadow-sm" : ""
        }`}
        style={{ backgroundColor: "var(--z-nav)" }}
      >
        <div className="mx-auto grid h-full max-w-[1440px] grid-cols-[1fr_auto] items-center px-4 sm:px-6 md:grid-cols-[1fr_auto_1fr] lg:px-10">
          {/* Left: Brand */}
          <div className="flex items-center">
            <Link
              href="/"
              aria-label="ZOID home"
              className="group inline-flex items-center gap-2.5 text-[var(--z-ink)] no-underline"
            >
              <img
                src="/zoid-logo.svg"
                alt="ZOID"
                className="h-5 w-5 object-contain drop-shadow-[2px_0_0_rgba(179,13,13,0.45)] transition-transform duration-200 group-hover:scale-105"
              />
              <span
                className="text-xl tracking-[0.14em] text-[var(--z-ink)] uppercase"
                style={{ fontFamily: "Anton, Impact, sans-serif" }}
              >
                zoid
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#b30d0d]" />
            </Link>
          </div>

          {/* Center: Desktop Nav Links */}
          <nav
            className="hidden md:flex items-center justify-center gap-8 lg:gap-10"
            aria-label="Primary navigation"
          >
            {NAV_ITEMS.map((item) => {
              const active = item.match(location);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group relative flex h-16 items-center text-[13px] font-semibold tracking-wide transition-colors ${
                    active
                      ? "text-[var(--z-ink)]"
                      : "text-[var(--z-muted)] hover:text-[var(--z-ink)]"
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute right-0 bottom-0 left-0 h-[2px] bg-[#b30d0d] transition-transform duration-200 origin-left ${
                      active
                        ? "scale-x-100"
                        : "scale-x-0 group-hover:scale-x-100 opacity-60"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Right: Search, Theme Toggle, Saved Icon, Account Icon */}
          <div className="flex items-center justify-end gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={handleSearch}
              aria-label="Search ZOID"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--z-border)] bg-[var(--z-surface-alt)] text-[var(--z-ink)] transition-all duration-200 hover:border-[#b30d0d]/60 hover:text-[#b30d0d]"
            >
              <Search size={15} />
            </button>

            {toggleTheme && (
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--z-border)] bg-[var(--z-surface-alt)] text-[var(--z-ink)] transition-all duration-200 hover:border-[#b30d0d]/60 hover:text-[#b30d0d]"
              >
                {theme === "light" ? <Moon size={15} /> : <Sun size={15} />}
              </button>
            )}

            <button
              type="button"
              onClick={handleSaved}
              aria-label="View saved stories"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[var(--z-border)] bg-[var(--z-surface-alt)] text-[var(--z-ink)] transition-all duration-200 hover:border-[#b30d0d]/60 hover:text-[#b30d0d]"
            >
              <Bookmark size={15} />
              {savedCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#b30d0d] px-1 text-[9px] font-bold text-white">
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
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#b30d0d] bg-[#b30d0d] text-xs font-bold text-white transition-transform hover:scale-105"
                >
                  {getInitials(user.name)}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setLocation("/auth")}
                  aria-label="Sign in or create account"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--z-border)] bg-[var(--z-surface-alt)] text-[var(--z-ink)] transition-all duration-200 hover:border-[#b30d0d] hover:text-[#b30d0d]"
                >
                  <User size={15} />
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
                    className="mt-2 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-[var(--z-ink)] transition-colors hover:bg-[var(--z-surface-alt)] hover:text-[#b30d0d]"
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
        <div className="grid h-16 grid-cols-4 items-center px-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.match(location);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex flex-col items-center justify-center gap-1 py-1.5 text-[10px] font-semibold tracking-wide transition-colors ${
                  active ? "text-[#b30d0d]" : "text-[var(--z-muted)]"
                }`}
              >
                {active && (
                  <span className="absolute top-0 h-[2.5px] w-8 rounded-full bg-[#b30d0d]" />
                )}
                <Icon size={18} strokeWidth={active ? 2.4 : 1.9} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
