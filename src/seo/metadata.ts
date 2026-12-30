/**
 * Single source of truth for the site's canonical domain.
 */
const metaEnv = typeof import.meta !== "undefined" ? (import.meta as any).env : undefined;
const envSiteUrl = metaEnv?.VITE_SITE_URL ? String(metaEnv.VITE_SITE_URL).trim() : "";

export const SITE_URL = envSiteUrl
  ? (envSiteUrl.includes("jobmatch.company") ? "https://www.jobmatch.company" : envSiteUrl.replace(/\/$/, ""))
  : "https://www.jobmatch.company";

export interface PageMetadataConfig {
  title: string;
  description: string;
  keywords: string[];
  canonicalUrl: string;
  ogImage: string;
  robots?: string;
  jsonLd?: Record<string, any>;
}

const OG_IMAGE = "https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=1200&auto=format&fit=crop&q=80";

export const METADATA_DICTIONARY: Record<string, PageMetadataConfig> = {
  landing: {
    title: "JobMatch : swipe les offres d'emploi qui te correspondent",
    description: "Importe ton CV, choisis tes critères et swipe des offres d'emploi en France et au Canada. Chaque offre gardée arrive avec un CV et une lettre adaptés.",
    keywords: ["offres d'emploi", "recherche d'emploi", "swipe emploi", "emploi France", "emploi Canada", "JobMatch"],
    canonicalUrl: `${SITE_URL}/`,
    ogImage: OG_IMAGE,
    robots: "index, follow, max-image-preview:large, max-snippet:-1",
  },
  swipe: {
    title: "Tes offres d'emploi à swiper | JobMatch",
    description: "Des offres d'emploi triées selon ton métier, tes compétences et tes critères. Swipe à droite pour préparer ta candidature.",
    keywords: ["offres d'emploi", "swipe emploi", "recherche emploi", "JobMatch"],
    canonicalUrl: `${SITE_URL}/swipe`,
    ogImage: OG_IMAGE,
    robots: "index, follow",
  },
  pricing: {
    title: "Tarifs | JobMatch",
    description: "Commence gratuitement avec 20 swipes par jour et 3 candidatures offertes. Pass 7 jours à 9,90 € ou abonnement dès 19,90 € par mois.",
    keywords: ["tarifs JobMatch", "abonnement recherche d'emploi"],
    canonicalUrl: `${SITE_URL}/pricing`,
    ogImage: OG_IMAGE,
    robots: "index, follow",
  },
};

/**
 * Client-side DOM Meta Tags Updater (Hook / Helper)
 * Dynamically updates document.title, OpenGraph, Twitter and Meta Description tags
 */
export function updateDOMMetaTags(config: PageMetadataConfig) {
  if (typeof document === "undefined") return;

  // 1. Title
  document.title = config.title;

  // 2. Helper to set or create meta tag
  const setMetaTag = (attr: "name" | "property", key: string, content: string) => {
    let el = document.querySelector(`meta[${attr}="${key}"]`);
    if (!el) {
      el = document.createElement("meta");
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute("content", content);
  };

  // 3. Primary Meta Tags
  setMetaTag("name", "title", config.title);
  setMetaTag("name", "description", config.description);
  if (config.keywords?.length) {
    setMetaTag("name", "keywords", config.keywords.join(", "));
  }
  if (config.robots) {
    setMetaTag("name", "robots", config.robots);
  }

  // 4. OpenGraph Tags
  setMetaTag("property", "og:title", config.title);
  setMetaTag("property", "og:description", config.description);
  setMetaTag("property", "og:url", config.canonicalUrl);
  setMetaTag("property", "og:site_name", "JobMatch");
  if (config.ogImage) {
    setMetaTag("property", "og:image", config.ogImage);
  }

  // 5. Twitter Card Tags (both name and property for maximum bot compatibility)
  setMetaTag("name", "twitter:card", "summary_large_image");
  setMetaTag("name", "twitter:url", config.canonicalUrl);
  setMetaTag("property", "twitter:url", config.canonicalUrl);
  setMetaTag("name", "twitter:title", config.title);
  setMetaTag("property", "twitter:title", config.title);
  setMetaTag("name", "twitter:description", config.description);
  setMetaTag("property", "twitter:description", config.description);
  if (config.ogImage) {
    setMetaTag("name", "twitter:image", config.ogImage);
    setMetaTag("property", "twitter:image", config.ogImage);
  }

  // 6. Canonical Link
  let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonicalLink) {
    canonicalLink = document.createElement("link");
    canonicalLink.setAttribute("rel", "canonical");
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.setAttribute("href", config.canonicalUrl);

  // Set/update hreflang alternate links
  const setAlternateLink = (hreflang: string, href: string) => {
    let altLink = document.querySelector(`link[rel="alternate"][hreflang="${hreflang}"]`) as HTMLLinkElement | null;
    if (!altLink) {
      altLink = document.createElement("link");
      altLink.setAttribute("rel", "alternate");
      altLink.setAttribute("hreflang", hreflang);
      document.head.appendChild(altLink);
    }
    altLink.setAttribute("href", href);
  };

  const cleanBase = config.canonicalUrl.replace(/\/$/, "");
  const frUrl = config.canonicalUrl;
  const enUrl = config.canonicalUrl.endsWith("/") ? `${config.canonicalUrl}?lang=en` : `${cleanBase}?lang=en`;
  const xDefault = config.canonicalUrl;

  setAlternateLink("fr", frUrl);
  setAlternateLink("en", enUrl);
  setAlternateLink("x-default", xDefault);

  // 7. Dynamic JSON-LD injection if provided
  if (config.jsonLd) {
    let scriptTag = document.getElementById("dynamic-job-jsonld") as HTMLScriptElement | null;
    if (!scriptTag) {
      scriptTag = document.createElement("script");
      scriptTag.id = "dynamic-job-jsonld";
      scriptTag.type = "application/ld+json";
      document.head.appendChild(scriptTag);
    }
    scriptTag.textContent = JSON.stringify(config.jsonLd);
  }
}
