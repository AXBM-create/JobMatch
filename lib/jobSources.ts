/** Sources d'offres. Les pages carrières sont toujours actives ; les autres attendent leurs identifiants. */
import { searchCareerPages } from "./careerPages.js";
import { Contract, Country, JobOffer, JobPreferences, normalize } from "./jobMatching.js";

const TIMEOUT_MS = 12000;
const REMOTE = /\b(teletravail|remote|a distance|work from home|hybride)\b/;

const text = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const list = (v: unknown, max: number) =>
  (Array.isArray(v) ? v : []).map((x) => text(x, 80)).filter(Boolean).slice(0, max);
const stripHtml = (v: unknown) => String(v ?? "").replace(/<[^>]+>/g, " ").replace(/[ \t]+/g, " ").trim();
const safeUrl = (v: unknown) => (typeof v === "string" && /^https?:\/\//.test(v) ? v : "");
const remoteFrom = (value: string) => (REMOTE.test(normalize(value)) ? true : undefined);

export function cleanPreferences(raw: any): JobPreferences {
  const contracts: Contract[] = ["permanent", "fixed", "temp", "internship", "freelance"];
  const salary = Number(raw?.salaryMin);
  return {
    titles: list(raw?.titles, 3),
    country: raw?.country === "ca" ? "ca" : "fr",
    city: text(raw?.city, 80),
    radiusKm: Math.min(100, Math.max(5, Number(raw?.radiusKm) || 25)),
    contracts: contracts.filter((c) => Array.isArray(raw?.contracts) && raw.contracts.includes(c)),
    remoteOnly: raw?.remoteOnly === true,
    salaryMin: Number.isFinite(salary) && salary > 0 ? salary : undefined,
    excluded: list(raw?.excluded, 10),
    skills: list(raw?.skills, 40),
  };
}

async function getJson(url: string, init: RequestInit = {}) {
  const response = await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (response.status === 204) return null;
  // L'URL peut contenir une clé : on ne journalise que l'hôte
  if (!response.ok) throw new Error(`${new URL(url).host} responded ${response.status}`);
  return response.json();
}

// --- Adzuna (France et Canada) -------------------------------------------------
async function searchAdzuna(prefs: JobPreferences): Promise<JobOffer[]> {
  const pages = await Promise.all(
    prefs.titles.map((title) => {
      const params = new URLSearchParams({
        app_id: process.env.ADZUNA_APP_ID!,
        app_key: process.env.ADZUNA_APP_KEY!,
        results_per_page: "50",
        what: title,
      });
      if (prefs.city) {
        params.set("where", prefs.city);
        params.set("distance", String(prefs.radiusKm));
      }
      return getJson(`https://api.adzuna.com/v1/api/jobs/${prefs.country}/search/1?${params}`, {
        headers: { Accept: "application/json" },
      });
    })
  );
  return pages.flatMap((page: any) => page?.results || []).map((job: any): JobOffer => {
    const title = stripHtml(job.title);
    const description = stripHtml(job.description);
    const estimated = String(job.salary_is_predicted) === "1"; // estimation d'Adzuna, pas de l'employeur
    return {
      id: `adzuna-${job.id}`,
      source: "adzuna",
      title,
      company: stripHtml(job.company?.display_name),
      location: stripHtml(job.location?.display_name),
      description,
      partial: true,
      url: safeUrl(job.redirect_url),
      publishedAt: text(job.created),
      contract: job.contract_type === "permanent" ? "permanent" : job.contract_type === "contract" ? "fixed" : undefined,
      remote: remoteFrom(`${title} ${description}`),
      salaryMin: estimated ? undefined : Number(job.salary_min) || undefined,
      salaryMax: estimated ? undefined : Number(job.salary_max) || undefined,
      currency: prefs.country === "ca" ? "CAD" : "EUR",
    };
  });
}

// --- France Travail ---------------------------------------------------------------
let franceTravailToken: { value: string; expiresAt: number } | null = null;

async function getFranceTravailToken(): Promise<string> {
  if (franceTravailToken && franceTravailToken.expiresAt > Date.now()) return franceTravailToken.value;
  const data: any = await getJson("https://entreprise.francetravail.fr/connexion/oauth2/access_token?realm=%2Fpartenaire", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: process.env.FRANCE_TRAVAIL_CLIENT_ID!,
      client_secret: process.env.FRANCE_TRAVAIL_CLIENT_SECRET!,
      scope: "api_offresdemploiv2 o2dsoffre",
    }),
  });
  franceTravailToken = { value: data.access_token, expiresAt: Date.now() + (Number(data.expires_in) - 60) * 1000 };
  return franceTravailToken.value;
}

// Villes à arrondissements : l'API attend le département
const DISTRICT_CITIES: Record<string, string> = { "75056": "75", "69123": "69", "13055": "13" };

const FT_CONTRACTS: Record<string, Contract> = { CDI: "permanent", CDD: "fixed", MIS: "temp", LIB: "freelance" };

/** "Annuel de 35000.0 Euros à 40000.0 Euros" -> [35000, 40000] ; les autres formats sont ignorés */
function parseAnnualSalary(label: unknown): number[] {
  const value = String(label ?? "");
  if (!/^annuel/i.test(value)) return [];
  return (value.match(/\d+(?:[.,]\d+)?/g) || []).map((n) => Math.round(parseFloat(n.replace(",", ".")))).filter((n) => n > 5000);
}

async function searchFranceTravail(prefs: JobPreferences): Promise<JobOffer[]> {
  const place: Record<string, string> = {};
  if (prefs.city) {
    const cities: any = await getJson(
      `https://geo.api.gouv.fr/communes?${new URLSearchParams({ nom: prefs.city, boost: "population", limit: "1", fields: "code" })}`
    );
    const code = cities?.[0]?.code;
    if (!code) return [];
    if (DISTRICT_CITIES[code]) place.departement = DISTRICT_CITIES[code];
    else Object.assign(place, { commune: code, distance: String(prefs.radiusKm) });
  }
  const token = await getFranceTravailToken();
  const pages = await Promise.all(
    prefs.titles.map((title) =>
      getJson(
        `https://api.francetravail.io/partenaire/offresdemploi/v2/offres/search?${new URLSearchParams({ motsCles: title, range: "0-49", ...place })}`,
        { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" } }
      )
    )
  );
  return pages.flatMap((page: any) => page?.resultats || []).map((job: any): JobOffer => {
    const skills = (job.competences || []).map((c: any) => c.libelle).filter(Boolean);
    const description = [stripHtml(job.description), skills.length ? `Compétences : ${skills.join(", ")}` : ""].filter(Boolean).join("\n\n");
    const salary = parseAnnualSalary(job.salaire?.libelle);
    return {
      id: `ft-${job.id}`,
      source: "france-travail",
      title: stripHtml(job.intitule),
      company: stripHtml(job.entreprise?.nom),
      location: stripHtml(job.lieuTravail?.libelle),
      description,
      partial: false,
      url: safeUrl(job.origineOffre?.urlOrigine) || `https://candidat.francetravail.fr/offres/recherche/detail/${encodeURIComponent(job.id)}`,
      publishedAt: text(job.dateCreation),
      contract: job.alternance ? "internship" : FT_CONTRACTS[job.typeContrat],
      remote: remoteFrom(`${job.intitule} ${job.description}`),
      salaryMin: salary[0],
      salaryMax: salary[1],
      currency: "EUR",
    };
  });
}

const SOURCES: { name: string; countries: Country[]; enabled: () => boolean; search: (p: JobPreferences) => Promise<JobOffer[]> }[] = [
  { name: "career-pages", countries: ["fr", "ca"], enabled: () => true, search: searchCareerPages },
  {
    name: "france-travail",
    countries: ["fr"],
    enabled: () => Boolean(process.env.FRANCE_TRAVAIL_CLIENT_ID && process.env.FRANCE_TRAVAIL_CLIENT_SECRET),
    search: searchFranceTravail,
  },
  {
    name: "adzuna",
    countries: ["fr", "ca"],
    enabled: () => Boolean(process.env.ADZUNA_APP_ID && process.env.ADZUNA_APP_KEY),
    search: searchAdzuna,
  },
];

/** null : aucune source configurée pour ce pays. Une source en panne n'empêche pas les autres de répondre. */
export async function searchJobs(prefs: JobPreferences): Promise<JobOffer[] | null> {
  const sources = SOURCES.filter((s) => s.countries.includes(prefs.country) && s.enabled());
  if (sources.length === 0) return null;
  const results = await Promise.allSettled(sources.map((s) => s.search(prefs)));
  results.forEach((r, i) => r.status === "rejected" && console.error(`[Jobs] ${sources[i].name}: ${r.reason?.message}`));
  if (results.every((r) => r.status === "rejected")) throw new Error("All job sources failed");
  return results.flatMap((r) => (r.status === "fulfilled" ? r.value : [])).filter((o) => o.title && o.url);
}
