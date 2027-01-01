import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";
import designers from "../../data/designers.json";
import maisons from "../../data/maisons.json";

export function getStaticPaths() {
  return {
    paths: designers.map(({ slug }) => ({ params: { slug } })),
    fallback: false,
  };
}

export function getStaticProps({ params }) {
  const designer = designers.find((d) => d.slug === params.slug);
  const maisonSlugs = new Set(maisons.map((m) => m.slug));

  // Só vira link a maison que já tem página no site
  const career = designer.career.map((job) => ({
    ...job,
    hasPage: maisonSlugs.has(job.slug),
  }));

  return { props: { designer: { ...designer, career } } };
}

export default function CreativeProfile({ designer }) {
  const router = useRouter();

  return (
    <>
      <Head>
        <title>{`${designer.name} | creative.index`}</title>
      </Head>

      <section className="creative-profile-layout">
        {/* LADO ESQUERDO: CONTEÚDO (SCROLL) */}
        <div className="profile-info-column">
          <button onClick={() => router.back()} className="back-btn">
            <span className="back-arrow">&larr;</span> back
          </button>

          <header className="profile-header">
            <h1 className="profile-name">
              {designer["name"] || designer.name}
            </h1>

            <div className="profile-meta">
              <p>
                <strong>Full Name:</strong> {designer["full-name"]}
              </p>
              {designer["born-at"] && (
                <p>
                  <strong>Born:</strong> {designer["born-at"]}
                </p>
              )}
              <p>
                <strong>Where:</strong> {designer["born-in"]}
              </p>
              {designer["social-media"].length > 0 && (
                <p>
                  <strong>Social media:</strong>
                  {/* Se for um Array (caso do Demna) */}
                  {Array.isArray(designer["social-media"]) ? (
                    designer["social-media"].map((link, i) => (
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
                    /* Se for uma String direta (caso dos outros) */
                    <a
                      href={designer["social-media"]}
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
            <h2 className="timeline-title">Career path</h2>
            <div className="timeline-list">
              {designer.career &&
                designer.career.map((job, index) => {
                  const details = (
                    <div className="card-main">
                      <h3 className="card-maison">{job.maison}</h3>
                      {job.role && (
                        <span className="card-role">{job.role}</span>
                      )}
                      {job.period && (
                        <span className="card-period">{job.period}</span>
                      )}
                    </div>
                  );

                  return job.hasPage ? (
                    <Link
                      href={`/maisons/${job.slug}`}
                      key={index}
                      className="timeline-card"
                    >
                      {details}
                      <span className="card-arrow">&rarr;</span>
                    </Link>
                  ) : (
                    <div key={index} className="timeline-card timeline-static">
                      {details}
                    </div>
                  );
                })}
            </div>
          </div>
        </div>

        {/* LADO DIREITO: IMAGEM (FIXA) */}
        {designer.image ? (
          <div className="profile-image-column">
            <img
              src={designer.image}
              alt={designer.name}
              className="designer-full-img"
            />
          </div>
        ) : (
          /* Sem retrato ainda: iniciais no lugar da foto */
          <div
            className="profile-image-column profile-initials"
            aria-hidden="true"
          >
            {designer.name
              .split(" ")
              .map((word) => word[0])
              .join("")}
          </div>
        )}
      </section>
    </>
  );
}
