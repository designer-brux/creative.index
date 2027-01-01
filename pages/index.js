import Head from "next/head";
import Link from "next/link";
import { useEffect } from "react";
import Dress from "../components/home/Dress";
import Thread from "../components/home/Thread";
import designersData from "../data/designers.json";
import maisonsData from "../data/maisons.json";

const latestUpdates = [
  ...designersData.map((d) => ({ ...d, type: "creatives" })),
  ...maisonsData.map((m) => ({ ...m, type: "maisons" })),
]
  .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
  .slice(0, 5);

export default function Home() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("active");
        });
      },
      { threshold: 0.15 },
    );
    document
      .querySelectorAll(".reveal-text")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Head>
        <title>creative.index</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <main>
        <Dress />

        <section className="hero-text-modern">
          <h2 className="massive-heading">
            Dive into the creative legacy of the world’s luxury maisons, tracing
            the visionaries who shaped style, culture, and identity.
          </h2>
        </section>

        <Thread />

        <section className="updates-modern container">
          <div className="updates-header">
            <h2 className="heading-tertiary reveal-text">LATEST UPDATES</h2>
            <p className="small-p reveal-text">
              CURATED RECENT ADDITIONS TO THE ARCHIVE
            </p>
          </div>

          <ul className="updates-modern-list">
            {latestUpdates.map((item) => (
              <li
                key={`${item.type}-${item.id}`}
                className="update-modern-item reveal-text"
              >
                <Link
                  href={`/${item.type}/${item.slug}`}
                  className="update-modern-link"
                >
                  <div className="update-main-info">
                    <h3 className="update-modern-title">{item.name}</h3>
                    <span className="update-type-tag">
                      {item.type === "maisons" ? "MAISON" : "CREATIVE"}
                    </span>
                  </div>

                  <div className="update-meta-info">
                    <span className="update-arrow">&rarr;</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
