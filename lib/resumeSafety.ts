/**
 * Garde-fous de la génération : lecture des .docx et contrôle que l'IA
 * n'ajoute ni chiffres, ni employeurs, ni diplômes, ni certifications.
 */
import { unzipSync, strFromU8 } from "fflate";

const MAX_XML_BYTES = 10 * 1024 * 1024;

/** Texte d'un .docx, en-têtes et pieds de page compris (les coordonnées y sont souvent). */
export function extractDocxText(base64: string): string {
  const files = unzipSync(new Uint8Array(Buffer.from(base64, "base64")), {
    filter: (f) =>
      /^word\/(document|header\d*|footer\d*)\.xml$/.test(f.name) && f.originalSize <= MAX_XML_BYTES,
  });
  const order = (name: string) => (name.includes("header") ? 0 : name.includes("document") ? 1 : 2);
  return Object.keys(files)
    .sort((a, b) => order(a) - order(b))
    .map((name) =>
      strFromU8(files[name])
        .replace(/<mc:Fallback>[\s\S]*?<\/mc:Fallback>/g, "") // zones de texte en double
        .replace(/<w:tab\/>/g, "\t")
        .replace(/<w:br[^>]*\/>|<\/w:p>/g, "\n")
        .replace(/<[^>]+>/g, "")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/&amp;/g, "&")
    )
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const text = (v: unknown): string => (typeof v === "string" ? v.trim() : "");
const list = (v: unknown): string[] => (Array.isArray(v) ? v.map(text).filter(Boolean) : []);

/** Nombres d'un texte, sans séparateurs : "1 200,5" -> "12005" */
function numbersIn(value: string): string[] {
  return (value.match(/\d+(?:[.,\s\u00a0\u202f]\d+)*/g) || []).map((n) => n.replace(/\D/g, ""));
}

function knownNumbers(source: string): Set<string> {
  const groups = source.match(/\d+/g) || [];
  return new Set([...numbersIn(source), ...groups]);
}

/** Retire les phrases qui contiennent un nombre absent des informations du candidat. */
function dropUnsupported(value: string, known: Set<string>): string {
  return value
    .split(/(?<=[.!?])\s+/)
    .filter((sentence) =>
      numbersIn(sentence).every((n) => known.has(n)) ||
      (sentence.match(/\d+/g) || []).every((n) => known.has(n))
    )
    .join(" ")
    .trim();
}

export interface CleanProfile {
  fullName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  website: string;
  avatarUrl: string;
  summary: string;
  experiences: { role: string; company: string; period: string; highlights: string[] }[];
  education: { degree: string; school: string; year: string; details: string }[];
  skills: string[];
  languages: string[];
  certifications: string[];
}

export function cleanProfile(raw: any): CleanProfile {
  return {
    fullName: text(raw?.fullName),
    // Le titre affiché est "titre • ville • e-mail" : on ne garde que le titre
    title: text(raw?.title).split(" • ")[0],
    email: text(raw?.email),
    phone: text(raw?.phone),
    location: text(raw?.location),
    linkedin: text(raw?.linkedin),
    website: text(raw?.website),
    avatarUrl: text(raw?.avatarUrl),
    summary: text(raw?.summary),
    experiences: (Array.isArray(raw?.experiences) ? raw.experiences : [])
      .map((e: any) => ({
        role: text(e?.role),
        company: text(e?.company),
        period: text(e?.period),
        highlights: list(e?.highlights),
      }))
      .filter((e: any) => e.role || e.company),
    education: (Array.isArray(raw?.education) ? raw.education : [])
      .map((e: any) => ({
        degree: text(e?.degree),
        school: text(e?.school),
        year: text(e?.year),
        details: text(e?.details),
      }))
      .filter((e: any) => e.degree || e.school),
    skills: list(raw?.skills),
    languages: list(raw?.languages),
    certifications: list(raw?.certifications),
  };
}

export interface CleanJob {
  title: string;
  company: string;
  address: string;
  manager: string;
  description: string;
}

/** Accepte les deux formats envoyés par le site (création et régénération). */
export function cleanJob(raw: any): CleanJob {
  return {
    title: text(raw?.jobTitle) || text(raw?.title),
    company: text(raw?.companyName) || text(raw?.company),
    address: text(raw?.companyAddress) || text(raw?.location),
    manager: text(raw?.hiringManagerName),
    description: text(raw?.jobDescription) || text(raw?.description),
  };
}

/** Recompose la réponse de l'IA à partir des faits fournis par le candidat. */
export function enforceFacts(data: any, profile: CleanProfile, job: CleanJob, date: string) {
  const profileFacts = JSON.stringify({ ...profile, avatarUrl: "" });
  const known = knownNumbers(profileFacts);
  const letterKnown = knownNumbers(`${profileFacts} ${JSON.stringify(job)}`);
  const ai = data.resume;

  const sameLength = Array.isArray(ai.experiences) && ai.experiences.length === profile.experiences.length;
  const experiences = profile.experiences.map((src, i) => {
    const out = sameLength ? ai.experiences[i] : null;
    const highlights = list(out?.highlights)
      .map((h) => dropUnsupported(h, known))
      .filter(Boolean);
    const period = text(out?.period);
    return {
      role: src.role || text(out?.role),
      company: src.company,
      period: period && numbersIn(period).join() === numbersIn(src.period).join() ? period : src.period,
      // Une expérience sans détail dans le CV reste sans détail
      highlights: src.highlights.length === 0 ? [] : highlights.length > 0 ? highlights : src.highlights,
    };
  });

  const score = Math.round(Number(data.matchScore));
  const contact = [profile.title, profile.location, profile.email, profile.phone].filter(Boolean).join(" • ");
  const paragraphs = list(data.coverLetter.paragraphs)
    .map((p) => dropUnsupported(p, letterKnown))
    .filter(Boolean);
  if (paragraphs.length === 0) throw new Error("Empty cover letter");

  return {
    matchScore: Number.isFinite(score) ? Math.min(100, Math.max(0, score)) : 0,
    matchSummary: text(data.matchSummary),
    matchedKeywords: list(data.matchedKeywords),
    missingKeywords: list(data.missingKeywords),
    tailoringAdvice: list(data.tailoringAdvice),
    resume: {
      personalInfo: {
        fullName: profile.fullName,
        title: contact,
        location: profile.location,
        email: profile.email,
        phone: profile.phone,
        linkedin: profile.linkedin,
        website: profile.website,
        avatarUrl: profile.avatarUrl,
      },
      summary: dropUnsupported(text(ai.summary), known) || profile.summary,
      experiences,
      education: profile.education,
      skills: profile.skills.length > 0 ? list(ai.skills).slice(0, profile.skills.length) : [],
      languages: profile.languages,
      certifications: profile.certifications,
    },
    coverLetter: {
      date,
      recipient: { name: job.manager, title: "", company: job.company, address: job.address },
      salutation: text(data.coverLetter.salutation),
      paragraphs,
      signOff: text(data.coverLetter.signOff),
      signerName: profile.fullName,
      signerTitle: profile.title,
    },
  };
}
