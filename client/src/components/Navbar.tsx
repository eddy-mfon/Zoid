import { useState, useEffect } from "react";
import { Link } from "wouter";

export interface NavbarProps {
  scrolled?: boolean;
  mobileMenu?: boolean;
  setMobileMenu?: (open: boolean) => void;
  utilityOpen?: "search" | "saved" | null;
  setUtilityOpen?: (type: "search" | "saved" | null) => void;
  setCartOpen?: (open: boolean) => void;
  savedCount?: number;
}

const assets = {
  mark: "/zoid-logo.svg",
};

export default function Navbar({
  scrolled: externalScrolled,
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

  return (
    <header className={isScrolled ? "topbar topbar-scrolled" : "topbar"}>
      {/* Brand */}
      <Link className="brand" href="/" aria-label="ZOID Archives home">
        <img src={assets.mark} alt="ZOID" />
        <span>ZOID</span>
        <i />
      </Link>

      {/* Archives-only navigation */}
      <div className="nav-frame">
        <nav className="nav-links" aria-label="Main navigation">
          <div className="nav-items-wrap">
            <Link href="/" className="active">
              <span>Archives</span>
            </Link>
          </div>
        </nav>
      </div>

      {/* Editorial Division Tag */}
      <div className="top-actions action-rail">
        <span
          style={{
            fontSize: 9,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "#b3b0aa",
            fontWeight: 700,
            whiteSpace: "nowrap",
          }}
        >
          SPORTS · TRACK · COURT
        </span>
      </div>
    </header>
  );
}
