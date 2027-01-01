import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { sendGAEvent } from "@next/third-parties/google";

export default function Header() {
  const [navOpen, setNavOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [red, setRed] = useState(false);
  const { asPath } = useRouter();

  // Some ao descer, volta ao subir. Sobre a hero vermelha, fica vermelho.
  useEffect(() => {
    let last = window.scrollY;
    const update = () => {
      const y = Math.max(0, window.scrollY);
      const hero = document.querySelector('[data-header="red"]');
      setRed(!!hero && hero.getBoundingClientRect().bottom > 88);
      if (y < 88) setHidden(false);
      else if (Math.abs(y - last) < 6) return;
      else setHidden(y > last);
      last = y;
    };
    setHidden(false);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [asPath]);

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
    <header
      className={`header ${navOpen ? "nav-open" : ""} ${hidden && !navOpen ? "is-hidden" : ""} ${red && !navOpen ? "on-red" : ""}`}
      onFocus={() => setHidden(false)}
    >
      <Link href="/" className="nav-logo">
        <div className="nav-brand">
          <span className="heading-primary">creative.index</span>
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
