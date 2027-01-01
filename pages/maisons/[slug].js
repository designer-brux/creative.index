import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";
import maisons from "../../data/maisons.json";
import designers from "../../data/designers.json";

export function getStaticPaths() {
  return {
    paths: maisons.map(({ slug }) => ({ params: { slug } })),
    fallback: false,
  };
}

export function getStaticProps({ params }) {
  const { slug } = params;
  const maison = maisons.find((m) => m.slug === slug);

  // Uma entrada por passagem na maison: atuais primeiro, depois as mais
  // recentes; passagens sem ano de início ficam no fim
  const startYear = (job) =>
    Number(job.period.match(/^(?:From )?(\d{4})/)?.[1] ?? 0);
  const history = designers
    .flatMap((designer) =>
      designer.career
        .filter((job) => job.slug === slug)
        .map((job) => ({ name: designer.name, slug: designer.slug, job })),
    )
    .sort(
      (a, b) =>
        b.job.current - a.job.current || startYear(b.job) - startYear(a.job),
    );

  return { props: { maison, history } };
}

export default function MaisonProfile({ maison, history }) {
  const router = useRouter();

  return (
    <>
      <Head>
        <title>{`${maison.name} | creative.index`}</title>
      </Head>

      <section className="creative-profile-layout">
        <div className="profile-info-column">
          <button onClick={() => router.back()} className="back-btn">
            <span className="back-arrow">&larr;</span> back
          </button>

          <header className="profile-header">
            <h1 className="profile-name">{maison.name}</h1>
            <div className="profile-meta">
              <p>
                <strong>Founded:</strong> {maison.founded}
              </p>
              <p>
                <strong>Origin:</strong> {maison.origin}
              </p>
              <p>
                <strong>Website:</strong>
                <a
                  href={maison.website}
                  target="_blank"
                  rel="noreferrer"
                  className="social-link"
                >
                  {maison.website
                    .replace("https://", "")
                    .replace("www.", "")
                    .replace("/", "")}
                </a>
              </p>
              {maison["social-media"].length > 0 && (
                <p>
                  <strong>Social media:</strong>
                  {/* Se for um Array (caso do Demna) */}
                  {Array.isArray(maison["social-media"]) ? (
                    maison["social-media"].map((link, i) => (
                      <a
                        key={i}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="social-link"
                      >
                        {link.platform}
                      </a>
                    ))
                  ) : (
                    <a
                      href={maison["social-media"]}
                      target="_blank"
                      rel="noreferrer"
                      className="social-link"
                    >
                      Instagram
                    </a>
                  )}
                </p>
              )}
            </div>
          </header>

          <div className="timeline-section">
            <h2 className="timeline-title">Creative History</h2>
            <div className="timeline-list">
              {history.length > 0 ? (
                history.map(({ name, slug, job }, index) => (
                  <Link
                    href={`/creatives/${slug}`}
                    key={index}
                    className="timeline-card"
                  >
                    <div className="card-main">
                      <h3 className="card-maison">{name}</h3>
                      {job.role && (
                        <span className="card-role">{job.role}</span>
                      )}
                      {job.period && (
                        <span className="card-period">{job.period}</span>
                      )}
                    </div>
                    <span className="card-arrow">&rarr;</span>
                  </Link>
                ))
              ) : (
                <p
                  className="medium-p"
                  style={{ paddingTop: "2rem", color: "#666" }}
                >
                  No creative history recorded yet.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="profile-image-column">
          <img
            src={maison.image}
            alt={maison.name}
            className="designer-full-img"
          />
        </div>
      </section>
    </>
  );
}
