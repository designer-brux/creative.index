import Link from "next/link";
import { useState } from "react";
import { sendGAEvent } from "@next/third-parties/google";

export default function Header() {
  const [navOpen, setNavOpen] = useState(false);
  const toggleNav = () => setNavOpen(!navOpen);

  const handleNavClick = (category) => {
    setNavOpen(false);
    sendGAEvent({
      event: "nav_click", // Nome padronizado
      location: "header", // Parâmetro de localização
      label: category, // Nome do botão
    });
  };

  return (
    <header className={`header ${navOpen ? "nav-open" : ""}`}>
      <Link href="/" className="nav-logo">
        <div className="nav-brand">
          <h1 className="heading-primary">creative.index</h1>
        </div>
      </Link>

      <nav className="nav-header">
        <Link href="/maisons" onClick={() => handleNavClick("by_maisons")}>
          by.maisons
        </Link>
        <Link href="/creatives" onClick={() => handleNavClick("by_creatives")}>
          by.creatives
        </Link>
        <Link href="/contact" onClick={() => handleNavClick("contact")}>
          contact
        </Link>
      </nav>

      <button
        className="btn-mobile-nav"
        onClick={toggleNav}
        aria-label={navOpen ? "Close menu" : "Open menu"}
        aria-expanded={navOpen}
      >
        <svg
          className="fa-bars icon-mobile-nav"
          viewBox="0 0 32 32"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          aria-hidden="true"
        >
          <path d="M3 8h26M3 16h26M3 24h26" />
        </svg>
        <svg
          className="fa-xmark icon-mobile-nav"
          viewBox="0 0 32 32"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          aria-hidden="true"
        >
          <path d="M6 6l20 20M26 6L6 26" />
        </svg>
      </button>
    </header>
  );
}
