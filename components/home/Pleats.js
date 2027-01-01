import { useEffect, useRef, useState } from "react";
import s from "./Pleats.module.css";

// A frase é impressa num tecido plissado. Cada prega mostra uma fatia do
// mesmo texto; o scroll abre as pregas até o pano cobrir o vermelho.
export default function Pleats({ children }) {
  const section = useRef(null);
  const cloth = useRef(null);
  const flat = useRef(null);
  const [n, setN] = useState(22);

  useEffect(() => {
    const narrow = matchMedia("(max-width: 700px)");
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const size = () => setN(narrow.matches ? 10 : 22);
    size();
    narrow.addEventListener("change", size);

    let frame = 0;
    let now = null;
    const paint = () => {
      frame = 0;
      const box = section.current.getBoundingClientRect();
      const vh = window.innerHeight;
      // Começa quando a seção ainda está entrando, termina antes de soltar
      const from = vh * 0.55;
      const to = -(box.height - vh) * 0.78;
      const goal = calm.matches
        ? 1
        : Math.min(1, Math.max(0, (from - box.top) / (from - to)));
      now = now === null ? goal : now + (goal - now) * 0.16;
      if (Math.abs(goal - now) < 0.0005) now = goal;

      const ease = now * now * (3 - 2 * now);
      const angle = (1 - ease) * 1.535; // 88 graus: fechado
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const strips = cloth.current.children;
      const count = strips.length;
      const W = cloth.current.clientWidth;
      const w = W / count;
      const left = (W - W * cos) / 2;
      const slope = sin * 0.42;
      for (let i = 0; i < count; i++) {
        const odd = i % 2;
        strips[i].style.transform =
          `matrix(${cos}, ${odd ? -slope : slope}, 0, 1, ${left + i * w * cos}, ${odd ? slope * w : 0})`;
        strips[i].style.setProperty(
          "--shade",
          (sin * (odd ? 0.62 : 0.16)).toFixed(3),
        );
      }
      // Aberto por completo: troca as pregas pelo texto inteiro, sem emendas
      flat.current.style.visibility = now > 0.998 ? "visible" : "hidden";
      if (now !== goal) frame = requestAnimationFrame(paint);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    paint();
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(frame);
      narrow.removeEventListener("change", size);
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
    };
  }, [n]);

  return (
    <section className={s.section} ref={section}>
      <h2 className={s.real}>{children}</h2>
      <div className={s.stage} aria-hidden="true">
        <div className={s.cloth} ref={cloth} style={{ "--n": n }}>
          {Array.from({ length: n }, (_, i) => (
            <div key={i} className={s.strip}>
              <div
                className={s.print}
                style={{ left: `calc(${-i} * 100cqw / ${n})` }}
              >
                <p>{children}</p>
              </div>
            </div>
          ))}
        </div>
        <div className={`${s.print} ${s.flat}`} ref={flat}>
          <p>{children}</p>
        </div>
      </div>
    </section>
  );
}
