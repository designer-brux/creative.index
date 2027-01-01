import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { houses, people } from "./people";
import s from "./Thread.module.css";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

export default function Thread() {
  const [ready, setReady] = useState(false);
  const section = useRef(null);
  useEffect(() => {
    // A costura só começa quando a seção aparece; aí os retratos baixam.
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setReady(true);
        io.disconnect();
        people.forEach((x) => {
          new Image().src = x.img;
        });
      },
      { rootMargin: "0px 0px -35% 0px" },
    );
    io.observe(section.current);
    return () => io.disconnect();
  }, []);
  const [who, setWho] = useState(
    Math.max(
      0,
      people.findIndex((x) => x.slug === "matthieu-blazy"),
    ),
  );
  const [sewn, setSewn] = useState(false);
  const [line, setLine] = useState("");
  const wall = useRef(null);
  const words = useRef({});
  const touched = useRef(null);
  const p = people[who];
  // Da primeira casa até a atual
  const path = [...p.career].reverse();

  useIso(() => {
    const box = wall.current;
    const draw = () => {
      // Maior corpo de texto que ainda cabe na altura
      const max = box.parentElement.clientHeight;
      let lo = 16;
      let hi = 200;
      while (hi - lo > 0.5) {
        const m = (lo + hi) / 2;
        box.style.fontSize = `${m}px`;
        if (box.offsetHeight <= max && box.scrollWidth <= box.clientWidth)
          lo = m;
        else hi = m;
      }
      box.style.fontSize = `${lo}px`;
      const o = box.getBoundingClientRect();
      const r = path.map((c) => {
        const b = words.current[c.maison].getBoundingClientRect();
        return {
          l: b.left - o.left,
          r: b.right - o.left,
          y: b.top - o.top + b.height * 0.86,
        };
      });
      // Cada palavra pode ser costurada nos dois sentidos. Escolhe a
      // combinação com menos linha entre uma e outra, sem repetir trechos.
      const ends = (i, m) =>
        (m >> i) & 1 ? [r[i].r, r[i].l] : [r[i].l, r[i].r];
      let best = 0;
      let least = Infinity;
      for (let m = 0; m < 1 << r.length; m++) {
        let sum = 0;
        for (let i = 1; i < r.length; i++) {
          const gap = ends(i, m)[0] - ends(i - 1, m)[1];
          sum += Math.hypot(gap, r[i].y - r[i - 1].y);
        }
        if (sum < least) {
          least = sum;
          best = m;
        }
      }
      let [start, x] = ends(0, best);
      let d = `M ${start} ${r[0].y} L ${x} ${r[0].y}`;
      for (let i = 1; i < r.length; i++) {
        const [a, b] = ends(i, best);
        const y0 = r[i - 1].y;
        const y = r[i].y;
        const same = Math.abs(y0 - y) < 4;
        const k = same ? 0 : 30 + Math.abs(y - y0) * 0.45;
        const out = Math.sign(x - ends(i - 1, best)[0]);
        d += ` C ${x + out * k} ${y0}, ${a - Math.sign(b - a) * k} ${y}, ${a} ${y} L ${b} ${y}`;
        x = b;
      }
      setLine(d);
    };
    draw();
    document.fonts.ready.then(draw);
    const ro = new ResizeObserver(draw);
    ro.observe(box.parentElement);
    return () => ro.disconnect();
  }, [who]);

  return (
    <section className={s.section} ref={section}>
      <header className={s.head}>
        <h2>Follow the thread</h2>
        <p>
          {people.length} creatives, {houses.length} maisons. Choose a name to
          trace the career.
        </p>
      </header>
      <div className={s.hero}>
        <div className={s.frame}>
          <p className={s.wall} ref={wall}>
            {houses.map((h, i) => {
              const stop = p.career.filter((c) => c.maison === h);
              return (
                <span key={h}>
                  <span
                    ref={(el) => (words.current[h] = el)}
                    style={{
                      transitionDelay: ready && !sewn ? `${i * 45}ms` : "0s",
                    }}
                    className={`${s.word} ${ready ? s.on : ""} ${
                      ready && stop.length ? s.stop : ""
                    }`}
                  >
                    {h.replace(/ /g, "\u00a0")}
                    {ready && stop.length > 0 && (
                      <small>{stop.map((c) => c.period).join(", ")}</small>
                    )}
                  </span>{" "}
                </span>
              );
            })}
            {ready && line && (
              <svg className={s.svg} aria-hidden="true">
                <mask
                  id="sew"
                  maskUnits="userSpaceOnUse"
                  x="-200"
                  y="-200"
                  width="4000"
                  height="4000"
                >
                  <path
                    key={line}
                    d={line}
                    pathLength="1"
                    className={`${s.reveal} ${sewn ? "" : s.first}`}
                    onAnimationEnd={() => setSewn(true)}
                  />
                </mask>
                <path d={line} className={s.stitch} mask="url(#sew)" />
              </svg>
            )}
          </p>
        </div>
        <aside className={s.side}>
          <div className={s.photo}>
            <img key={p.slug} src={p.img} alt={p.name} loading="lazy" />
          </div>
          <ul className={s.names}>
            {people.map((x, i) => (
              <li key={x.slug}>
                <Link
                  href={`/creatives/${x.slug}`}
                  className={i === who ? s.here : ""}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setWho(i)}
                  onPointerDown={() => (touched.current = who)}
                  onFocus={() => setWho(i)}
                  onClick={(e) => {
                    const was = touched.current;
                    touched.current = null;
                    if (was !== null && was !== i) {
                      e.preventDefault();
                      setWho(i);
                    }
                  }}
                >
                  {x.name}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
