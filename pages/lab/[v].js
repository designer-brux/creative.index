import Head from "next/head";
import Link from "next/link";
import { useState } from "react";
import Slits from "../../components/lab/Slits";
import Thread from "../../components/lab/Thread";
import Dress from "../../components/lab/Dress";

// PROVISÓRIO: três direções para loading + hero, só para escolha.
const views = {
  frestas: [Slits, "Frestas"],
  linha: [Thread, "Linha"],
  vestido: [Dress, "Vestido"],
};

export default function Lab({ v }) {
  const [run, setRun] = useState(0);
  const Hero = views[v][0];
  return (
    <>
      <Head>
        <title>{`Direção ${views[v][1]} | creative.index`}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex" />
      </Head>
      <main className={`lab-${v}`}>
        <Hero key={`${v}-${run}`} />
        <section className="lab-text">
          <h2>
            Dive into the creative legacy of the world’s luxury maisons, tracing
            the visionaries who shaped style, culture, and identity.
          </h2>
        </section>
      </main>
      <div className="lab-bar">
        {Object.keys(views).map((k) => (
          <Link
            key={k}
            href={`/lab/${k}`}
            aria-current={k === v ? "page" : undefined}
          >
            {views[k][1]}
          </Link>
        ))}
        <button
          onClick={() => {
            setRun(run + 1);
            window.scrollTo(0, 0);
          }}
        >
          Repetir loading
        </button>
      </div>
      <style jsx global>{`
        body:has(.lab-bar) {
          --lab: 4.4rem;
          padding-top: 4.4rem;
        }
        .lab-text {
          padding: 20rem 2.4rem;
        }
        .lab-text h2 {
          max-width: 22ch;
          margin: 0 auto;
          font-size: clamp(3rem, 5vw, 7rem);
          font-weight: 500;
          line-height: 1.05;
          letter-spacing: -0.03em;
        }
        .lab-bar {
          position: fixed;
          z-index: 50;
          inset: 0 0 auto;
          height: 4.4rem;
          justify-content: center;
          align-items: center;
          display: flex;
          background: #1a1a1a;
          white-space: nowrap;
        }
        .lab-bar a,
        .lab-bar button {
          padding: 1.2rem 1.4rem;
          border: 0;
          background: none;
          color: #b9b1ad;
          font:
            500 1.4rem "General Sans",
            sans-serif;
          text-decoration: none;
          cursor: pointer;
        }
        .lab-bar a[aria-current] {
          color: #fff;
          text-decoration: underline;
          text-underline-offset: 0.4rem;
        }
        body:has(.lab-vestido) .header {
          position: relative;
          z-index: 5;
        }
        body:has(.lab-vestido) .header:not(.nav-open) :is(a, h1, svg) {
          color: #f2edeb !important;
        }
      `}</style>
    </>
  );
}

export async function getStaticPaths() {
  return {
    paths: Object.keys(views).map((v) => ({ params: { v } })),
    fallback: false,
  };
}
export async function getStaticProps({ params }) {
  return { props: { v: params.v } };
}
