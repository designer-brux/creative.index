import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import designers from "../../data/designers.json";
import maisons from "../../data/maisons.json";
import s from "./Dress.module.css";

const SRC = "/imgs/hero/dress.webp";
const SEEN = "hasSeenPreloader";

const storage = {
  seen() {
    try {
      return sessionStorage.getItem(SEEN);
    } catch {
      return null;
    }
  },
  mark() {
    try {
      sessionStorage.setItem(SEEN, "true");
    } catch {}
  },
};

// O vestido se abre em leque conforme os bytes chegam.
function useBytes(src) {
  const [p, setP] = useState(0);
  const [url, setUrl] = useState(null);
  useEffect(() => {
    // O loading aparece uma vez por visita
    if (storage.seen()) {
      setUrl(src);
      setP(1);
      return;
    }
    let real = 0;
    let shown = 0;
    let frame;
    let blob;
    const stop = new AbortController();
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    (async () => {
      try {
        const res = await fetch(src, { signal: stop.signal });
        const total = Number(res.headers.get("content-length")) || 1;
        const reader = res.body.getReader();
        const parts = [];
        let got = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          parts.push(value);
          got += value.length;
          real = Math.min(0.95, got / total);
        }
        blob = URL.createObjectURL(new Blob(parts, { type: "image/webp" }));
        setUrl(blob);
        real = 1;
      } catch (e) {
        if (stop.signal.aborted) return;
        setUrl(src);
        real = 1;
      }
    })();
    const tick = () => {
      shown = calm ? real : Math.min(real, shown + 0.011);
      setP(shown);
      if (shown < 1) frame = requestAnimationFrame(tick);
      else storage.mark();
    };
    frame = requestAnimationFrame(tick);
    return () => {
      stop.abort();
      cancelAnimationFrame(frame);
      if (blob) URL.revokeObjectURL(blob);
    };
  }, [src]);
  return { p, url };
}

export default function Dress() {
  const { p, url } = useBytes(SRC);
  const ready = p >= 1;
  const stage = useRef(null);
  const move = (e) => {
    if (e.pointerType !== "mouse") return;
    const x = e.clientX / window.innerWidth - 0.5;
    stage.current.style.setProperty("--dx", x.toFixed(3));
  };
  const a = p * 360;
  const fan = ready
    ? undefined
    : `conic-gradient(from 90deg at 46% 38%, #000 ${a}deg, transparent ${a + 14}deg)`;
  return (
    <section
      className={`${s.hero} ${ready ? s.ready : ""}`}
      ref={stage}
      data-header="red"
      onPointerMove={move}
    >
      <h1 className={s.words}>
        <span>The names </span>
        <span>behind </span>
        <span>the names</span>
      </h1>
      <div className={s.dress}>
        {url && (
          <img
            src={url}
            alt=""
            style={{ WebkitMaskImage: fan, maskImage: fan }}
          />
        )}
      </div>
      <nav className={s.links}>
        <Link href="/creatives">{designers.length} creatives</Link>
        <Link href="/maisons">{maisons.length} maisons</Link>
      </nav>
    </section>
  );
}
