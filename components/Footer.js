import Link from "next/link";
import { useEffect, useRef } from "react";
import { sendGAEvent } from "@next/third-parties/google";

const WORD = "creative.index";

export default function Footer() {
  const logo = useRef(null);

  const trackFooterClick = (label) => {
    sendGAEvent({
      event: "nav_click", // Mesmo nome do Header
      location: "footer", // Diferencia de onde veio o clique
      label: label,
    });
  };

  // As letras sobem esticadas como tecido e se soltam, uma a uma, no fim.
  // Com o mouse, as letras perto do cursor voltam a esticar.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = logo.current;
    const letters = [...box.querySelectorAll("span")];
    const size = letters.map(() => 0);
    let pointer = null;
    let frame = 0;
    let visible = false;
    let freed = null; // quando o footer terminou de entrar

    const paint = () => {
      frame = 0;
      const r = box.getBoundingClientRect();
      const vh = window.innerHeight;
      const room = box.parentElement.clientHeight / r.height;
      // Quanto falta para o fim da página, em alturas de tela
      const rest =
        (document.documentElement.scrollHeight - window.scrollY - vh) / vh;
      if (rest > 0.3) freed = null;
      else if (rest < 0.12 && freed === null) freed = performance.now();
      let moving = false;
      letters.forEach((el, i) => {
        const loose = freed !== null && performance.now() - freed > i * 45;
        if (freed !== null && !loose) moving = true;
        let goal = loose ? 1 : room;
        if (pointer !== null && loose) {
          const x = el.offsetLeft + el.offsetWidth / 2;
          const near = Math.exp(-(((pointer - x) / (r.width * 0.11)) ** 2));
          goal = Math.max(goal, 1 + near * (room - 1) * 0.85);
        }
        if (!size[i]) size[i] = goal;
        size[i] += (goal - size[i]) * 0.1;
        if (Math.abs(goal - size[i]) > 0.002) moving = true;
        else size[i] = goal;
        el.style.transform = `scaleY(${size[i].toFixed(4)})`;
      });
      if (moving && visible) frame = requestAnimationFrame(paint);
    };
    const wake = () => {
      if (!frame && visible) frame = requestAnimationFrame(paint);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      wake();
    });
    const move = (e) => {
      if (e.pointerType !== "mouse") return;
      pointer = e.clientX - box.getBoundingClientRect().left;
      wake();
    };
    const leave = () => {
      pointer = null;
      wake();
    };
    const area = box.parentElement;
    io.observe(area);
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", leave);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", leave);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, []);

  return (
    <footer className="footer">
      <div className="footer-top">
        <nav className="nav-footer" aria-label="Footer">
          <Link href="/maisons" onClick={() => trackFooterClick("by_maisons")}>
            by.maisons
          </Link>
          <Link
            href="/creatives"
            onClick={() => trackFooterClick("by_creatives")}
          >
            by.creatives
          </Link>
          <Link href="/contact" onClick={() => trackFooterClick("contact")}>
            contact
          </Link>
        </nav>
        <p className="footer-text">
          All brand names and logos on creative.index are property of their
          owners. This is an independent editorial project, not affiliated with
          any brand.
        </p>
      </div>
      <div className="footer-stage">
        <Link
          href="/"
          className="footer-logo"
          aria-label="creative.index"
          ref={logo}
        >
          {[...WORD].map((c, i) => (
            <span key={i} aria-hidden="true">
              {c}
            </span>
          ))}
        </Link>
      </div>
    </footer>
  );
}
