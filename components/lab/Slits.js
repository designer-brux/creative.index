import Link from "next/link";
import { useRef, useState } from "react";
import useLoad from "./useLoad";
import { people } from "./people";
import s from "./Slits.module.css";

export default function Slits() {
  const { arrived, ready } = useLoad(
    people.map((p) => p.img),
    150,
  );
  const [open, setOpen] = useState(2);
  const p = people[open];
  // Qual estava aberta quando o dedo encostou (null no teclado)
  const touched = useRef(null);

  return (
    <section className={`${s.hero} ${ready ? s.ready : ""}`}>
      <div className={s.row}>
        {people.map((x, i) => (
          <Link
            key={x.slug}
            href={`/creatives/${x.slug}`}
            aria-label={`${x.name}, ${x.house}`}
            className={`${s.slit} ${arrived.includes(i) ? s.in : ""} ${
              ready && i === open ? s.open : ""
            }`}
            onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}
            onPointerDown={() => (touched.current = open)}
            onFocus={() => setOpen(i)}
            onClick={(e) => {
              // No toque, o primeiro toque abre a fresta; o segundo entra.
              const was = touched.current;
              touched.current = null;
              if (was !== null && was !== i) {
                e.preventDefault();
                setOpen(i);
              }
            }}
          >
            {arrived.includes(i) && <img src={x.img} alt="" />}
          </Link>
        ))}
      </div>
      <div className={s.caption} aria-live="polite">
        {ready ? (
          <p key={p.slug} className={s.pair}>
            <span>{p.name}</span>
            <span>{p.house}</span>
          </p>
        ) : (
          <p className={s.pair}>
            <span>{arrived.length}</span>
            <span>{people.length}</span>
          </p>
        )}
      </div>
    </section>
  );
}
