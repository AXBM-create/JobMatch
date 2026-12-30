/** Rendu HTML des pages /emploi côté serveur : tout le contenu est lisible sans JavaScript. */
import { collectCareerOffers } from "./careerPages.js";
import { matchOffer, normalize, type Country, type JobOffer } from "./jobMatching.js";
import { ADSENSE_CLIENT } from "./adsense.js";
import { PRIVACY, PRIVACY_UPDATED } from "./privacy.js";
import { SEO_HUB, SEO_PAGES, type SeoPage } from "./seoPages.js";

const SITE = "https://www.jobmatch.company";
const MAX_OFFERS = 16;
/** Trop peu d'offres : la page reste utile aux visiteurs mais n'est pas proposée à Google */
const MIN_OFFERS_TO_INDEX = 3;

const esc = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const findSeoPage = (path: string): SeoPage | undefined => {
  const clean = path.toLowerCase().replace(/\/+$/, "");
  return clean === SEO_HUB.path ? SEO_HUB : SEO_PAGES.find((p) => p.path === clean);
};

type Listed = JobOffer & { country: Country };

/** Sur une page de ville, les postes sur place passent avant le télétravail. */
const isLocal = (offer: JobOffer, page: SeoPage) =>
  Boolean(page.city) && normalize(offer.location).includes(normalize(page.city!)) && !/remote|teletravail/.test(normalize(offer.location));

/** Offres d'une page ; null si les pages carrières ne répondent pas à temps. */
async function offersFor(page: SeoPage): Promise<Listed[] | null> {
  const countries: Country[] = page.country ? [page.country] : ["fr", "ca"];
  const lists = await Promise.all(countries.map((country) => collectCareerOffers(country, page.city || "")));
  // En alternant les pays : la page ne doit pas afficher la France puis le Canada
  const kept = lists.map((list) =>
    list
      .filter((offer) => {
        if (!page.titles) return true;
        const match = matchOffer(offer, { titles: page.titles, country: offer.country, city: "", radiusKm: 25, contracts: [], remoteOnly: false, excluded: [], skills: [] });
        return match?.reasons[0].status === "yes";
      })
      .sort((a, b) => Number(isLocal(b, page)) - Number(isLocal(a, page)) || b.publishedAt.localeCompare(a.publishedAt))
  );
  const mixed: Listed[] = [];
  for (let i = 0; i < Math.max(...kept.map((l) => l.length)); i++) kept.forEach((l) => l[i] && mixed.push(l[i]));
  const seen = new Set<string>();
  return mixed.filter((o) => {
    const key = normalize(`${o.title}|${o.company}|${o.country}`);
    return seen.has(key) ? false : Boolean(seen.add(key));
  });
}

/** Au plus trois offres par entreprise, pour montrer la variété. */
function pickVaried(offers: Listed[]): Listed[] {
  const count: Record<string, number> = {};
  return offers.filter((o) => (count[o.company] = (count[o.company] || 0) + 1) <= 3).slice(0, MAX_OFFERS);
}

const swipeLink = (page: SeoPage) => {
  const params = new URLSearchParams();
  if (page.titles) params.set("metier", page.titles.join(", "));
  if (page.city) params.set("ville", page.city);
  if (page.country) params.set("pays", page.country);
  const query = params.toString();
  return `/swipe${query ? `?${query}` : ""}`;
};

const linkList = (pages: SeoPage[], current: string) =>
  `<ul class="links">${pages.filter((p) => p.path !== current).map((p) => `<li><a href="${p.path}">${esc(p.label)}</a></li>`).join("")}</ul>`;

const CSS = `
*{box-sizing:border-box;margin:0}body{background:#141414;color:#f5f5f5;font:400 17px/1.65 Sora,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
a{color:#34d399}a:focus-visible{outline:2px solid #34d399;outline-offset:3px}.w{max-width:1080px;margin:auto;padding:0 20px}
header{border-bottom:1px solid #2c2c2c}header .w{display:flex;justify-content:space-between;align-items:center;gap:16px;min-height:64px}
.brand{color:#fff;font-weight:700;font-size:20px;text-decoration:none}.btn{display:inline-block;background:#10b981;color:#0a0a0a;font-weight:700;text-decoration:none;border-radius:2px;padding:15px 24px}.btn:hover{background:#34d399}.btn.s{padding:9px 16px;font-size:14px}
.crumbs{font-size:14px;color:#a3a3a3;padding:22px 0 0}.crumbs a{color:#a3a3a3}
h1{font-size:clamp(30px,5vw,50px);line-height:1.1;letter-spacing:-.035em;text-wrap:balance;max-width:19em;margin:22px 0 18px}
.intro{color:#cfcfcf;font-size:19px;max-width:40em;margin-bottom:26px}.note{color:#a3a3a3;font-size:14px;margin-top:12px}
h2{font-size:26px;line-height:1.25;letter-spacing:-.02em;margin:0 0 16px;text-wrap:balance}
.jobs{margin:52px 0 60px}.jobs ul{list-style:none;padding:0;border-top:1px solid #2c2c2c}.jobs li{border-bottom:1px solid #2c2c2c}
.jobs li a{display:grid;grid-template-columns:1fr auto;gap:2px 20px;padding:15px 0;text-decoration:none;color:#fff}.jobs li a:hover b{color:#34d399}.jobs b{font-weight:600}.jobs span{color:#a3a3a3;font-size:15px;grid-column:1}.jobs i{font-style:normal;color:#a3a3a3;font-size:14px;grid-row:1;grid-column:2}
article section{max-width:42em;margin-bottom:44px}article p{color:#d4d4d4;margin-bottom:14px}article section ul{padding-left:22px;color:#d4d4d4}article section li{margin-bottom:8px}
.end{background:#1c1c1c;border-radius:14px;padding:32px;margin:12px 0 56px}.end p{color:#cfcfcf;margin-bottom:20px;max-width:36em}
.more{border-top:1px solid #2c2c2c;padding:36px 0 20px}.more h2{font-size:18px;margin-bottom:12px}.links{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:8px 22px;margin-bottom:28px}
.big .links{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px}.big .links a{display:block;background:#1f1f1f;border-radius:8px;padding:16px 18px;color:#fff;font-weight:600;text-decoration:none}.big .links a:hover{background:#2a2a2a}
footer{border-top:1px solid #2c2c2c;color:#a3a3a3;font-size:14px;padding:24px 0 40px}footer a{color:#a3a3a3;margin-right:18px}
@media(max-width:600px){.jobs li a{grid-template-columns:1fr}.jobs i{grid-row:auto;grid-column:1}.btn:not(.s){display:block;text-align:center}}`;

export async function renderSeoPage(page: SeoPage, timeoutMs = 20000): Promise<{ html: string; complete: boolean }> {
  const isHub = page === SEO_HUB;
  let offers: Listed[] | null = null;
  if (page.titles || page.city) {
    offers = await Promise.race([
      offersFor(page).catch((e) => {
        console.warn(`[SEO] ${page.path}: ${e?.message}`);
        return null;
      }),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs)),
    ]);
  }
  const needsOffers = Boolean(page.titles || page.city);
  const complete = !needsOffers || offers !== null;
  const shown = offers ? pickVaried(offers) : [];
  const indexable = !offers || offers.length >= MIN_OFFERS_TO_INDEX;
  // Pas d'annonce sur une page sans offre : Google l'interdit sur les pages vides
  const ads = indexable && (isHub || page.kind === "guide" || shown.length > 0);
  const cta = swipeLink(page);
  const url = SITE + page.path;
  const roles = SEO_PAGES.filter((p) => p.kind === "role");
  const cities = SEO_PAGES.filter((p) => p.kind === "city");
  const guides = SEO_PAGES.filter((p) => p.kind === "guide");
  const crumbs = [["Accueil", "/"], ...(isHub || page.kind === "guide" ? [] : [["Offres d'emploi", "/emploi"]]), [isHub ? "Offres d'emploi" : page.label, page.path]];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + path })),
  };

  const jobs = shown.length
    ? `<section class="jobs" aria-labelledby="offres"><h2 id="offres">${offers!.length} offre${offers!.length > 1 ? "s" : ""} ouverte${offers!.length > 1 ? "s" : ""} ${page.city ? `à ${esc(page.city)} ou en télétravail` : "en ce moment"}</h2><ul>${shown
        .map((o) => `<li><a href="${esc(o.url)}" rel="noopener" target="_blank"><b>${esc(o.title)}</b><span>${esc(o.company)}</span><i>${esc(o.location)}</i></a></li>`)
        .join("")}</ul>${offers!.length > shown.length ? `<p class="note">Une sélection de ces offres. Les autres sont dans la recherche par swipe.</p>` : ""}</section>`
    : needsOffers && offers
      ? `<section class="jobs"><h2>Peu d'offres en ce moment</h2><p class="note">Aucune annonce ne correspond aujourd'hui. Essaie un autre métier ou une autre ville.</p></section>`
      : `<div style="height:44px"></div>`;

  const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(page.title)}</title><meta name="description" content="${esc(page.description)}">
<meta name="robots" content="${indexable ? "index, follow" : "noindex, follow"}"><link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="JobMatch"><meta property="og:locale" content="fr_FR"><meta property="og:url" content="${url}"><meta property="og:title" content="${esc(page.title)}"><meta property="og:description" content="${esc(page.description)}">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700&display=swap">
<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-BMNVDSLKPM"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500,region:['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH']});gtag('js',new Date());gtag('config','G-BMNVDSLKPM')</script>
${ads ? `<meta name="google-adsense-account" content="${ADSENSE_CLIENT}"><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}" crossorigin="anonymous"></script>` : ""}
<style>${CSS}</style></head><body>
<header><div class="w"><a class="brand" href="/">JobMatch</a><a class="btn s" data-cta="haut" href="${esc(cta)}">Voir mes offres</a></div></header>
<main class="w"><nav class="crumbs" aria-label="Fil d'Ariane">${crumbs.map(([name, path], i) => (i < crumbs.length - 1 ? `<a href="${path}">${esc(name)}</a> / ` : `<span aria-current="page">${esc(name)}</span>`)).join("")}</nav>
<h1>${esc(page.h1)}</h1><p class="intro">${esc(page.intro)}</p>
<a class="btn" data-cta="principal" href="${esc(cta)}">${page.titles || page.city ? "Trier ces offres selon mon CV" : "Commencer à swiper"}</a><p class="note">20 swipes gratuits par jour et 3 candidatures offertes. Sans compte pour commencer.</p>
${isHub ? `<div class="big" style="margin:48px 0"><h2>Par métier</h2>${linkList(roles, "")}<h2>Par ville</h2>${linkList(cities, "")}</div>` : jobs}
<article>${page.sections
    .map((s) => `<section><h2>${esc(s.title)}</h2>${(s.text || []).map((t) => `<p>${esc(t)}</p>`).join("")}${s.list ? `<ul>${s.list.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>` : ""}</section>`)
    .join("")}</article>
<div class="end"><h2>Laisse les offres venir à toi</h2><p>Importe ton CV, choisis tes critères et swipe. Pour tes 3 premières offres gardées, le CV et la lettre sont offerts : relis-les, puis postule.</p><a class="btn" data-cta="bas" href="${esc(cta)}">Commencer gratuitement</a></div>
${isHub ? "" : `<nav class="more" aria-label="Autres pages"><h2>Offres par métier</h2>${linkList(roles, page.path)}<h2>Offres par ville</h2>${linkList(cities, page.path)}${page.kind === "guide" ? "" : `<h2>Guide</h2>${linkList(guides, page.path)}`}</nav>`}
</main><footer><div class="w"><a href="/">Accueil</a><a href="/emploi">Offres d'emploi</a><a href="/swipe-emploi">Mode d'emploi</a><a href="/pricing">Tarifs</a><a href="/confidentialite">Confidentialité</a></div></footer>
<script>document.addEventListener('click',function(e){var a=e.target.closest('[data-cta]');if(a)gtag('event','cta_offres',{emplacement:a.dataset.cta,page:location.pathname})})</script>
</body></html>`;
  return { html, complete };
}

/** Politique de confidentialité, avec sa propre adresse. */
export function renderPrivacy(): string {
  const link = (t: string) => esc(t).replace(/https:\/\/[^\s<]+/g, (u) => `<a href="${u}" rel="noopener">${u}</a>`);
  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Politique de confidentialité | JobMatch</title><meta name="description" content="Quelles données JobMatch utilise, pourquoi, qui les reçoit et comment exercer tes droits.">
<link rel="canonical" href="${SITE}/confidentialite">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700&display=swap">
<style>${CSS} article{padding-bottom:30px}article a{overflow-wrap:anywhere}</style></head><body>
<header><div class="w"><a class="brand" href="/">JobMatch</a></div></header>
<main class="w"><h1>Politique de confidentialité</h1><p class="note" style="margin-bottom:40px">Mise à jour le ${PRIVACY_UPDATED}</p>
<article>${PRIVACY.map((s) => `<section><h2>${esc(s.title)}</h2>${(s.text || []).map((t) => `<p>${link(t)}</p>`).join("")}${s.list ? `<ul>${s.list.map((l) => `<li>${link(l)}</li>`).join("")}</ul>` : ""}</section>`).join("")}</article>
</main><footer><div class="w"><a href="/">Accueil</a><a href="/emploi">Offres d'emploi</a><a href="/pricing">Tarifs</a></div></footer></body></html>`;
}
