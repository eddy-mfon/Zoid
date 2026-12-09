import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Plus } from "lucide-react";

export interface NavbarProps {
  scrolled?: boolean;
  mobileMenu?: boolean;
  setMobileMenu?: (open: boolean) => void;
  utilityOpen?: "search" | "saved" | null;
  setUtilityOpen?: (type: "search" | "saved" | null) => void;
  setCartOpen?: (open: boolean) => void;
  savedCount?: number;
  onOpenSubmit?: () => void;
}

const assets = {
  mark: "/zoid-logo.svg",
};

export default function Navbar({
  scrolled: externalScrolled,
  onOpenSubmit,
}: NavbarProps = {}) {
  const [internalScrolled, setInternalScrolled] = useState(false);

  useEffect(() => {
    if (externalScrolled !== undefined) return;
    const handleScroll = () => {
      setInternalScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [externalScrolled]);

  const isScrolled = externalScrolled ?? internalScrolled;

  const handleTellStory = () => {
    if (onOpenSubmit) {
      onOpenSubmit();
    } else {
      window.dispatchEvent(new CustomEvent("zoid:open-submit"));
    }
  };

  return (
    <header
      className={isScrolled ? "topbar archive-topbar archive-topbar-scrolled" : "topbar archive-topbar"}
    >
      {/* Left: Brand Logo */}
      <Link className="brand" href="/" aria-label="ZOID Archives home" style={{ color: "#ffffff" }}>
        <img src={assets.mark} alt="ZOID" />
        <span style={{ color: "#ffffff" }}>ZOID</span>
        <i />
      </Link>

      {/* Center: ZOID ARCHIVES (no underline hover) */}
      <div className="archive-nav-center">
        <span>ZOID ARCHIVES</span>
      </div>

      {/* Right: Tell Your Story CTA */}
      <div className="top-actions action-rail">
        <button
          type="button"
          onClick={handleTellStory}
          className="archive-nav-cta"
        >
          <span>Tell Your Story</span>
          <Plus size={14} />
        </button>
      </div>
    </header>
  );
}
