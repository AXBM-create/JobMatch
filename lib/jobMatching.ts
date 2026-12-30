/** Offres normalisées, préférences du candidat et calcul de correspondance (sans IA, explicable). */
import { canonicalTitle } from "./jobTitles.js";

export type Country = "fr" | "ca";
export type Contract = "permanent" | "fixed" | "temp" | "internship" | "freelance";

export interface JobOffer {
  id: string;
  source: "career-page" | "adzuna" | "france-travail" | "demo";
  title: string;
  company: string;
  location: string;
  description: string;
  /** La source ne fournit qu'un extrait de l'annonce */
  partial: boolean;
  url: string;
  publishedAt: string;
  contract?: Contract;
  remote?: boolean;
  salaryMin?: number;
  salaryMax?: number;
  currency: "EUR" | "CAD";
}

export interface JobPreferences {
  titles: string[];
  country: Country;
  city: string;
  radiusKm: number;
  contracts: Contract[];
  remoteOnly: boolean;
  salaryMin?: number;
  excluded: string[];
  skills: string[];
}

export interface MatchReason {
  status: "yes" | "no" | "unknown";
  label: string;
}

export interface MatchedOffer extends JobOffer {
  score: number;
  reasons: MatchReason[];
}

/** En dessous, l'offre n'est pas montrée */
const MIN_SCORE = 35;
/** Seuil relevé quand l'intitulé n'a rien à voir avec le métier recherché */
const MIN_SCORE_OTHER_TITLE = 50;

const STOP_WORDS = new Set(["de", "du", "des", "la", "le", "les", "en", "et", "un", "une", "pour", "the", "of", "and", "h", "f", "hf"]);

export const normalize = (value: string) =>
  value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9+#.]+/g, " ").replace(/\.+(?=\s|$)/g, "").trim();

const words = (value: string) => canonicalTitle(normalize(value)).split(" ").filter((w) => w.length > 1 && !STOP_WORDS.has(w));

/** "infirmier" ~ "infirmière", "développeur" ~ "développeuse", "chef" ~ "cheffe" */
const sameWord = (a: string, b: string) => {
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  if (short.length > 5 && long.length - short.length <= 3 && long.startsWith(short.slice(0, -3))) return true;
  return a === b || (short.length > 3 && long.length - short.length <= 2 && long.startsWith(short));
};

const containsPhrase = (haystack: string, phrase: string) => {
  const p = normalize(phrase);
  return p.length > 0 && ` ${haystack} `.includes(` ${p} `);
};

export const CONTRACT_LABELS: Record<Contract, string> = {
  permanent: "CDI / permanent",
  fixed: "CDD / temporaire",
  temp: "Intérim",
  internship: "Stage / alternance",
  freelance: "Freelance",
};

/** Renvoie null si l'offre contredit une condition ferme du candidat. */
export function matchOffer(offer: JobOffer, prefs: JobPreferences): MatchedOffer | null {
  const text = normalize(`${offer.title} ${offer.company} ${offer.description}`);
  if (prefs.excluded.some((word) => containsPhrase(text, word))) return null;
  if (prefs.remoteOnly && offer.remote === false) return null;
  if (prefs.contracts.length > 0 && offer.contract && !prefs.contracts.includes(offer.contract)) return null;
  const topSalary = offer.salaryMax ?? offer.salaryMin;
  if (prefs.salaryMin && topSalary && topSalary < prefs.salaryMin) return null;

  const reasons: MatchReason[] = [];
  let earned = 0;
  let possible = 0;

  // Métier : 50 points
  const titleWords = words(offer.title);
  // "Partnership Manager - Accountant Sector" n'est pas un poste de comptable :
  // un mot trouvé seulement après le premier séparateur compte pour moitié
  const mainWords = words(offer.title.split(/\s[-–—|]\s|[,(:]/)[0]);
  const titleFit = Math.max(
    0,
    ...prefs.titles.map((title) => {
      const wanted = words(title);
      const value = (w: string) => (mainWords.some((t) => sameWord(w, t)) ? 1 : titleWords.some((t) => sameWord(w, t)) ? 0.5 : 0);
      return wanted.length ? wanted.reduce((sum, w) => sum + value(w), 0) / wanted.length : 0;
    })
  );
  earned += 50 * titleFit;
  possible += 50;
  reasons.push({
    status: titleFit >= 0.99 ? "yes" : titleFit > 0 ? "unknown" : "no",
    label: titleFit >= 0.99 ? "Métier recherché" : titleFit > 0 ? "Métier proche" : "Intitulé différent",
  });

  // Compétences : 30 points. Sans information (extrait d'annonce, profil vide), note
  // neutre : l'affinité ne peut pas atteindre 100 % sur le seul intitulé
  possible += 30;
  const found = prefs.skills.filter((skill) => containsPhrase(text, skill));
  if (found.length > 0 || (!offer.partial && prefs.skills.length > 0)) {
    earned += 30 * Math.min(1, found.length / Math.min(3, prefs.skills.length));
    reasons.push(
      found.length > 0
        ? { status: "yes", label: `Tes compétences : ${found.slice(0, 3).join(", ")}` }
        : { status: "no", label: "Aucune de tes compétences citée" }
    );
  } else {
    earned += 15;
    reasons.push({ status: "unknown", label: "Compétences à vérifier dans l'annonce" });
  }

  if (prefs.contracts.length > 0) {
    if (offer.contract) {
      earned += 10;
      possible += 10;
    }
    reasons.push(
      offer.contract
        ? { status: "yes", label: CONTRACT_LABELS[offer.contract] }
        : { status: "unknown", label: "Contrat non précisé" }
    );
  }
  if (prefs.salaryMin) {
    if (topSalary) {
      earned += 10;
      possible += 10;
    }
    reasons.push(topSalary ? { status: "yes", label: "Salaire souhaité" } : { status: "unknown", label: "Salaire non précisé" });
  }
  if (prefs.remoteOnly) {
    if (offer.remote) {
      earned += 10;
      possible += 10;
    }
    reasons.push(offer.remote ? { status: "yes", label: "Télétravail" } : { status: "unknown", label: "Télétravail à confirmer" });
  }

  return { ...offer, score: Math.round((earned / possible) * 100), reasons };
}

export function rankOffers(offers: JobOffer[], prefs: JobPreferences): MatchedOffer[] {
  const seen = new Set<string>();
  return offers
    .filter((offer) => {
      // Une même annonce publiée ville par ville sur une page carrière ne sort qu'une fois
      const key = normalize(`${offer.title}|${offer.company}|${offer.source === "career-page" ? "" : offer.location}`);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((offer) => matchOffer(offer, prefs))
    .filter((offer): offer is MatchedOffer => offer !== null && offer.score >= (offer.reasons[0].status === "no" ? MIN_SCORE_OTHER_TITLE : MIN_SCORE))
    .sort((a, b) => b.score - a.score || b.publishedAt.localeCompare(a.publishedAt));
}
