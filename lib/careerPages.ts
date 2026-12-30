/**
 * Offres des pages carrières publiques (Greenhouse, Lever, Ashby) : lecture ouverte, sans clé.
 * Pour ajouter une entreprise : une ligne dans BOARDS avec l'identifiant de sa page carrière.
 */
import { Contract, Country, JobOffer, JobPreferences, matchOffer, normalize } from "./jobMatching.js";

type Ats = "greenhouse" | "lever" | "ashby";
interface Board {
  ats: Ats;
  id: string;
  name: string;
  countries: Country[];
}

const boards = (ats: Ats, countries: Country[], entries: Record<string, string>): Board[] =>
  Object.entries(entries).map(([id, name]) => ({ ats, id, name, countries }));

// Vérifiées le 30 décembre 2026 : chacune publiait des offres dans les pays indiqués
export const BOARDS: Board[] = [
  ...boards("greenhouse", ["fr"], { algolia: "Algolia", dashlane: "Dashlane", dataiku: "Dataiku", deliveroo: "Deliveroo", mirakl: "Mirakl", thefork: "TheFork" }),
  ...boards("greenhouse", ["fr", "ca"], { airbnb: "Airbnb", artefact: "Artefact", celonis: "Celonis", databricks: "Databricks", datadog: "Datadog", gitlab: "GitLab", hellofresh: "HelloFresh", ivalua: "Ivalua", mongodb: "MongoDB", samsara: "Samsara", shifttechnology: "Shift Technology", stripe: "Stripe" }),
  ...boards("greenhouse", ["ca"], { affirm: "Affirm", alayacare: "AlayaCare", asana: "Asana", brex: "Brex", d2l: "D2L", dropbox: "Dropbox", elastic: "Elastic", epicgames: "Epic Games", faire: "Faire", geotab: "Geotab", hootsuite: "Hootsuite", instacart: "Instacart", later: "Later", lyft: "Lyft", mejuri: "Mejuri", okta: "Okta", pinterest: "Pinterest", stackadapt: "StackAdapt", workleap: "Workleap" }),
  ...boards("lever", ["fr"], { agicap: "Agicap", blablacar: "BlaBlaCar", brevo: "Brevo", contentsquare: "Contentsquare", doctrine: "Doctrine", malt: "Malt", scaleway: "Scaleway", swile: "Swile", theodo: "Theodo", veepee: "Veepee", vestiairecollective: "Vestiaire Collective" }),
  ...boards("lever", ["fr", "ca"], { "360learning": "360Learning" }),
  ...boards("lever", ["ca"], { achievers: "Achievers", kabam: "Kabam", pointclickcare: "PointClickCare", waveapps: "Wave" }),
  ...boards("ashby", ["fr"], { alma: "Alma", backmarket: "Back Market", doctolib: "Doctolib", dust: "Dust", joko: "Joko", ledger: "Ledger", lifen: "Lifen", morpho: "Morpho", nabla: "Nabla", owkin: "Owkin", pennylane: "Pennylane", photoroom: "Photoroom", pivot: "Pivot", qonto: "Qonto", voodoo: "Voodoo" }),
  ...boards("ashby", ["fr", "ca"], { alan: "Alan", cohere: "Cohere", lightspeedhq: "Lightspeed" }),
  ...boards("ashby", ["ca"], { "1password": "1Password", bree: "Bree", float: "Float", hopper: "Hopper", jobber: "Jobber", klue: "Klue", neofinancial: "Neo Financial", ramp: "Ramp", wealthsimple: "Wealthsimple" }),
];

const CACHE_MS = 60 * 60 * 1000;
const TIMEOUT_MS = 12000;
const MAX_DESCRIPTION = 6000;
const PARALLEL = 30;
/** Annonces Greenhouse dont on va chercher le texte complet à chaque recherche */
const MAX_DETAILS = 40;

type CareerOffer = JobOffer & { country: Country; detailUrl?: string };

// --- Lieux ------------------------------------------------------------------------
const FRANCE = /\b(france|paris|lyon|marseille|nantes|bordeaux|lille|toulouse|rennes|grenoble|montpellier|strasbourg|nice|saint denis|tourcoing|levallois|sophia antipolis|aix en provence)\b/;
const CANADA = /\b(canada|toronto|montreal|vancouver|ottawa|calgary|edmonton|winnipeg|halifax|waterloo|kitchener|mississauga|victoria bc|quebec|ontario|alberta|british columbia|manitoba|saskatchewan|nova scotia|new brunswick)\b/;
const ELSEWHERE = /\b(texas|tx|usa|united states|washington|wa)\b/;

function countryOf(places: string[]): Country | null {
  // Lieu par lieu : une annonce peut proposer plusieurs villes
  for (const place of places.map(normalize)) {
    if (CANADA.test(place) && !(ELSEWHERE.test(place) && !/\bcanada\b/.test(place))) return "ca";
    if (FRANCE.test(place) && !ELSEWHERE.test(place)) return "fr";
  }
  return null;
}

const GREATER_CITIES: Record<string, string[]> = {
  paris: ["paris", "ile de france", "saint denis", "levallois", "boulogne", "neuilly", "nanterre", "la defense", "puteaux", "issy", "montreuil", "clichy"],
  lyon: ["lyon", "villeurbanne", "bron", "venissieux"],
  lille: ["lille", "tourcoing", "roubaix", "villeneuve d ascq"],
  montreal: ["montreal", "laval", "longueuil", "brossard"],
  toronto: ["toronto", "mississauga", "markham", "brampton", "north york", "etobicoke", "vaughan"],
  vancouver: ["vancouver", "burnaby", "richmond", "surrey"],
};

/** Sans coordonnées dans ces annonces, le rayon se limite à l'agglomération. */
export function inCity(offer: Pick<JobOffer, "location" | "remote">, city: string): boolean {
  const wanted = normalize(city);
  if (!wanted) return true;
  const places = offer.location.split(/[;•|]| or | ou /i).map(normalize);
  if (wanted === "quebec" || wanted === "ville de quebec") return places.some((p) => /^(quebec city|ville de quebec|quebec quebec|quebec qc)\b/.test(p) || p === "quebec");
  const names = GREATER_CITIES[wanted] || [wanted];
  return places.some((p) => names.some((n) => ` ${p} `.includes(` ${n} `))) || (offer.remote === true && places.some((p) => /\b(remote|teletravail)\b/.test(p)));
}

/** Au plus deux lieux à l'écran, en commençant par la ville demandée. */
export function shortLocation(offer: Pick<JobOffer, "location" | "remote">, city: string): string {
  const places = [...new Set(offer.location.split(" • "))];
  const near = places.filter((p) => city && inCity({ location: p, remote: offer.remote }, city));
  const sorted = [...near, ...places.filter((p) => !near.includes(p))];
  return sorted.slice(0, 2).join(" • ") + (sorted.length > 2 ? ` + ${sorted.length - 2} autre${sorted.length > 3 ? "s" : ""}` : "");
}

// --- Lecture des annonces -----------------------------------------------------------
const decodeEntities = (value: string) =>
  value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;|&rsquo;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");

export const htmlToText = (html: unknown) =>
  decodeEntities(
    decodeEntities(String(html ?? ""))
      .replace(/<li[^>]*>/gi, "\n- ")
      .replace(/<(br|\/p|\/div|\/h\d|\/ul|\/ol)[^>]*>/gi, "\n")
      .replace(/<[^>]+>/g, "")
  )
    .replace(/[ \t]+/g, " ")
    .replace(/\s*\n\s*(\n\s*)+/g, "\n\n")
    .trim()
    .slice(0, MAX_DESCRIPTION);

export function contractFrom(title: string, commitment = ""): Contract | undefined {
  const t = normalize(title);
  const c = normalize(commitment);
  if (/\b(stage|stagiaire|intern|internship|alternance|alternant|alternante|apprenti|apprentissage|apprenticeship|co op|coop)\b/.test(`${t} ${c}`)) return "internship";
  if (/\b(freelance|contractor)\b/.test(`${t} ${c}`)) return "freelance";
  if (/\b(interim)\b/.test(`${t} ${c}`)) return "temp";
  if (/\b(cdi|permanent)\b/.test(`${t} ${c}`)) return "permanent";
  if (/\b(cdd|fixed term|temporary|contract|maternity cover)\b/.test(c) || /\b(cdd|fixed term|short term contract|maternity cover)\b/.test(t)) return "fixed";
  return undefined; // "temps plein" ne dit rien du type de contrat
}

const isUrl = (v: unknown): v is string => typeof v === "string" && v.startsWith("https://");

export function parseBoard(board: Board, data: any): CareerOffer[] {
  const rows: any[] = board.ats === "lever" ? data : data?.jobs;
  if (!Array.isArray(rows)) throw new Error("Unexpected response");
  const offers: CareerOffer[] = [];

  for (const job of rows) {
    let places: string[];
    let remote: boolean | undefined;
    let offer: Pick<JobOffer, "title" | "description" | "url" | "publishedAt" | "contract" | "salaryMin" | "salaryMax">;
    let detailUrl: string | undefined;
    let salaryCurrency = "";

    if (board.ats === "greenhouse") {
      places = String(job.location?.name || "").split(/[;|]| or /i);
      offer = { title: job.title, description: "", url: job.absolute_url, publishedAt: job.first_published || job.updated_at || "", contract: contractFrom(job.title) };
      detailUrl = `https://boards-api.greenhouse.io/v1/boards/${board.id}/jobs/${job.id}`;
    } else if (board.ats === "lever") {
      places = job.categories?.allLocations?.length ? job.categories.allLocations : [job.categories?.location || ""];
      remote = job.workplaceType === "remote" ? true : job.workplaceType === "onsite" ? false : undefined;
      const yearly = job.salaryRange?.interval === "per-year-salary" ? job.salaryRange : null;
      salaryCurrency = yearly?.currency || "";
      const lists = (job.lists || []).map((l: any) => `${l.text}\n${htmlToText(l.content)}`).join("\n\n");
      offer = {
        title: job.text,
        description: `${job.descriptionPlain || ""}\n\n${lists}`.trim().slice(0, MAX_DESCRIPTION),
        url: job.hostedUrl,
        publishedAt: job.createdAt ? new Date(job.createdAt).toISOString() : "",
        contract: contractFrom(job.text, job.categories?.commitment),
        salaryMin: yearly?.min,
        salaryMax: yearly?.max,
      };
    } else {
      if (job.isListed === false) continue;
      places = [job.location, ...(job.secondaryLocations || []).map((l: any) => l.location)].filter(Boolean);
      remote = job.workplaceType === "Remote" ? true : job.workplaceType === "OnSite" ? false : undefined;
      const kind = ({ Intern: "internship", Contract: "contract", Temporary: "temporary" } as Record<string, string>)[job.employmentType];
      offer = {
        title: job.title,
        description: String(job.descriptionPlain || "").slice(0, MAX_DESCRIPTION),
        url: job.jobUrl,
        publishedAt: job.publishedAt || "",
        contract: contractFrom(job.title, kind),
      };
    }

    // Certaines annonces listent toutes leurs villes dans un seul champ
    places = places.flatMap((p) => p.split(/;/)).map((p) => p.trim()).filter(Boolean);

    // Le pays fourni par l'outil prime ; sinon on le déduit du lieu
    const declared = board.ats === "lever" ? job.country : board.ats === "ashby" ? job.address?.postalAddress?.addressCountry : "";
    const byPlace = (country: Country) => places.filter((p) => countryOf([p]) === country);
    if (/\b(remote|teletravail)\b/.test(normalize(places.join(" ")))) remote = remote ?? true;

    for (const country of board.countries) {
      const isDeclared = country === "fr" ? /^(fr|france)$/i.test(declared || "") : /^(ca|canada)$/i.test(declared || "");
      const local = byPlace(country);
      if (!isDeclared && local.length === 0) continue;
      if (!offer.title || !isUrl(offer.url)) continue;
      const currency = country === "ca" ? "CAD" : "EUR";
      const sameCurrency = salaryCurrency === currency;
      offers.push({
        ...offer,
        title: String(offer.title).trim(),
        id: `${board.ats}-${board.id}-${job.id}-${country}`,
        source: "career-page",
        company: board.name,
        location: (local.length ? local : places.slice(0, 1)).map((p) => p.trim()).join(" • "),
        partial: !offer.description,
        remote,
        currency,
        salaryMin: sameCurrency ? offer.salaryMin : undefined,
        salaryMax: sameCurrency ? offer.salaryMax : undefined,
        country,
        detailUrl,
      });
    }
  }
  return offers;
}

// --- Collecte ---------------------------------------------------------------------
const cache = new Map<string, { at: number; offers: CareerOffer[] }>();
const details = new Map<string, string>();

const endpoint = (b: Board) =>
  b.ats === "greenhouse"
    ? `https://boards-api.greenhouse.io/v1/boards/${b.id}/jobs`
    : b.ats === "lever"
      ? `https://api.lever.co/v0/postings/${b.id}?mode=json`
      : `https://api.ashbyhq.com/posting-api/job-board/${b.id}`;

async function getJson(url: string) {
  const response = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function inParallel<T>(items: T[], task: (item: T) => Promise<void>) {
  const queue = [...items];
  await Promise.all(Array.from({ length: Math.min(PARALLEL, queue.length) }, async () => {
    for (let item = queue.shift(); item !== undefined; item = queue.shift()) await task(item);
  }));
}

async function refreshBoards(country: Country): Promise<Board[]> {
  const selected = BOARDS.filter((b) => b.countries.includes(country));
  let failures = 0;

  await inParallel(selected, async (board) => {
    const key = `${board.ats}/${board.id}`;
    const cached = cache.get(key);
    if (cached && Date.now() - cached.at < CACHE_MS) return;
    try {
      cache.set(key, { at: Date.now(), offers: parseBoard(board, await getJson(endpoint(board))) });
    } catch (e: any) {
      failures++; // une page en panne garde ses dernières offres connues
      console.warn(`[Careers] ${key}: ${e?.message}`);
    }
  });
  if (failures === selected.length && selected.every((b) => !cache.has(`${b.ats}/${b.id}`))) throw new Error("No career page responded");
  return selected;
}

/** Toutes les offres d'un pays et d'une ville, sans filtre de métier ni texte complet. */
export async function collectCareerOffers(country: Country, city: string): Promise<(JobOffer & { country: Country })[]> {
  const selected = await refreshBoards(country);
  return selected
    .flatMap((b) => cache.get(`${b.ats}/${b.id}`)?.offers || [])
    .filter((o) => o.country === country && inCity(o, city))
    .map(({ detailUrl: _detailUrl, ...o }) => ({ ...o, location: shortLocation(o, city) }));
}

export async function searchCareerPages(prefs: JobPreferences): Promise<JobOffer[]> {
  const selected = await refreshBoards(prefs.country);
  const candidates = selected
    .flatMap((b) => cache.get(`${b.ats}/${b.id}`)?.offers || [])
    .filter((o) => o.country === prefs.country && inCity(o, prefs.city));

  // Greenhouse : texte complet uniquement pour les intitulés qui correspondent
  const toComplete = candidates
    .filter((o) => o.detailUrl)
    .map((offer) => ({ offer, match: matchOffer(offer, prefs) }))
    .filter(({ match }) => match && match.reasons[0].status !== "no")
    .sort((a, b) => b.match!.score - a.match!.score)
    .slice(0, MAX_DETAILS)
    .map(({ offer }) => offer);
  await inParallel(toComplete.filter((o) => !details.has(o.detailUrl!)), async (offer) => {
    try {
      const content = htmlToText((await getJson(offer.detailUrl!)).content);
      if (content) details.set(offer.detailUrl!, content);
    } catch (e: any) {
      console.warn(`[Careers] ${offer.id}: ${e?.message}`);
    }
  });
  if (details.size > 2000) details.clear();

  return candidates
    .map(({ country: _country, detailUrl, ...full }) => {
      const offer = { ...full, location: shortLocation(full, prefs.city) };
      const description = detailUrl ? details.get(detailUrl) : undefined;
      return description ? { ...offer, description, partial: false } : offer;
    })
    // Sans texte, une carte n'aide pas à choisir
    .filter((o) => o.description);
}
