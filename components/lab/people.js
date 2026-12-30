import designers from "../../data/designers.json";

// Ordem de chegada pensada pelo ritmo claro/escuro das fotos.
const order = [
  "jonathan-anderson",
  "maria-grazia-chiuri",
  "demna-gvasalia",
  "duran-lantink",
  "casey-cadwallader",
  "matthieu-blazy",
  "louise-trotter",
  "dario-vitale",
  "sabato-de-Sarno",
  "glenn-martens",
];

export const people = order.map((slug) => {
  const d = designers.find((x) => x.slug === slug);
  const now = d.career.find((c) => c.current);
  return {
    slug,
    name: d.name,
    img: `/imgs/hero/${slug}.webp`,
    house: (now || d.career[0]).maison,
    period: (now || d.career[0]).period,
    career: d.career,
  };
});
