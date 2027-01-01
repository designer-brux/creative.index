import designers from "../../data/designers.json";

// Retratos já recortados em public/imgs/hero. Só quem tem recorte entra na
// costura da home.
const portraits = [
  "casey-cadwallader",
  "dario-vitale",
  "demna-gvasalia",
  "duran-lantink",
  "glenn-martens",
  "jonathan-anderson",
  "louise-trotter",
  "maria-grazia-chiuri",
  "matthieu-blazy",
  "sabato-de-Sarno",
];

// O site ainda não mede visitas por ficha, então a ordem é alfabética.
// Quando houver números, basta ordenar por eles aqui.
export const people = designers
  .filter((d) => portraits.includes(d.slug))
  .map((d) => ({
    slug: d.slug,
    name: d.name,
    img: `/imgs/hero/${d.slug}.webp`,
    // Só passagens com data: sem elas a costura cruza as palavras
    career: d.career.filter((c) => c.period),
  }))
  .sort((a, b) => a.name.localeCompare(b.name))
  .slice(0, 10);

export const houses = [
  ...new Set(people.flatMap((p) => p.career.map((c) => c.maison))),
];
