import type { JobOffer } from "../../lib/jobMatching";

/** Offres et entreprises entièrement fictives, pour les aperçus (VITE_DEMO_OFFERS=1). */
const offer = (id: number, o: Partial<JobOffer> & Pick<JobOffer, "title" | "company" | "location" | "description">): JobOffer => ({
  id: `demo-${id}`,
  source: "demo",
  partial: false,
  url: "",
  publishedAt: new Date(Date.now() - id * 86400000).toISOString(),
  currency: "EUR",
  ...o,
});

export const DEMO_OFFERS: JobOffer[] = [
  offer(1, { title: "Chef de projet digital", company: "Atelier Boréal", location: "Lyon", contract: "permanent", remote: true, salaryMin: 42000, salaryMax: 48000, description: "Tu pilotes la refonte de sites et d'applications, du cadrage à la mise en ligne. Tu animes les ateliers, tu suis le budget et tu coordonnes designers et développeurs.\n\nProfil : gestion de projet, méthode agile, SEO et bonne aisance avec Figma." }),
  offer(2, { title: "Responsable projet web et mobile", company: "Maison Cerisier", location: "Villeurbanne", contract: "permanent", salaryMin: 45000, salaryMax: 52000, description: "Au sein de l'équipe e-commerce, tu définis la feuille de route et tu améliores le parcours d'achat.\n\nProfil : gestion de projet, analytics, e-commerce." }),
  offer(3, { title: "Chef de projet marketing digital", company: "Nuage & Co", location: "Lyon", contract: "fixed", salaryMin: 38000, salaryMax: 41000, description: "Remplacement de 12 mois. Tu gères les campagnes, l'emailing et le suivi des performances.\n\nProfil : SEO, analytics, rédaction web." }),
  offer(4, { title: "Product owner", company: "Fabrique Lumen", location: "Lyon", contract: "permanent", remote: true, salaryMin: 48000, salaryMax: 55000, description: "Tu recueilles les besoins, tu rédiges les user stories et tu priorises avec l'équipe technique.\n\nProfil : méthode agile, gestion de projet, sens du service." }),
  offer(5, { title: "Chargé de projet digital", company: "Rivage Studio", location: "Bron", contract: "permanent", description: "Tu accompagnes nos clients associatifs dans leurs projets web et tu formes leurs équipes.\n\nProfil : gestion de projet, WordPress, pédagogie." }),
];
