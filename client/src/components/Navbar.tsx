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
    <header className={isScrolled ? "topbar topbar-scrolled" : "topbar"}>
      {/* Brand */}
      <Link className="brand" href="/" aria-label="ZOID Archives home">
        <img src={assets.mark} alt="ZOID" />
        <span>ZOID</span>
        <i />
      </Link>

      {/* Center Label */}
      <div className="nav-frame">
        <nav className="nav-links" aria-label="Main navigation">
          <div className="nav-items-wrap">
            <Link href="/" className="active">
              <span>Archives</span>
            </Link>
          </div>
        </nav>
      </div>

      {/* Right Action Rail (Substack-inspired clean CTA) */}
      <div className="top-actions action-rail" style={{ gap: 12 }}>
        <span
          style={{
            fontSize: 9,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: "#9a958e",
            fontWeight: 600,
            whiteSpace: "nowrap",
          }}
        >
          SPORTS · TRACK · COURT
        </span>
        <button
          type="button"
          onClick={handleTellStory}
          style={{
            background: "var(--pink)",
            color: "#fff",
            border: "none",
            borderRadius: 8,
            padding: "8px 14px",
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            cursor: "pointer",
            whiteSpace: "nowrap",
          }}
        >
          Tell Your Story <Plus size={13} />
        </button>
      </div>
    </header>
  );
}
