/**
 * @file SwipeView.tsx
 * @description Cœur de JobMatch : profil + préférences -> offres à swiper -> CV et lettre générés pour chaque match.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ExternalLink, FileCheck, Heart, Loader2, RefreshCw, Settings2, Trash2, UploadCloud, X } from "lucide-react";
import { CONTRACT_LABELS, rankOffers, type Contract, type JobPreferences, type MatchedOffer } from "../../../lib/jobMatching";
import { ApplicationResult, CandidateFormInput } from "../../types";
import { DEMO_OFFERS } from "../../data/demoOffers";
import { parseCvFile } from "../../utils/cvUpload";
import { requestApplication, splitList } from "../../utils/application";
import { FREE_APPLICATIONS, FREE_SWIPES_PER_DAY, type Account } from "../../../lib/plans";
import { ApiError } from "../../utils/api";
import type { PaywallReason } from "../Paywall";
import { useLanguage } from "../../i18n/LanguageContext";
import { SourceLabel, SwipeCard, formatSalary } from "./SwipeCard";

const STORAGE_KEY = "jobmatch_swipe_v1";
// @ts-ignore : valeur remplacée à la compilation (vite.config.ts)
const DEMO = import.meta.env.VITE_DEMO_OFFERS === "1";

type Step = "profile" | "preferences" | "deck" | "matches";
interface Match {
  offer: MatchedOffer;
  status: "waiting" | "generating" | "ready" | "failed" | "no-cv" | "no-account" | "locked";
  application?: ApplicationResult;
}
interface Saved {
  candidate: CandidateFormInput | null;
  fileName: string;
  titles: string;
  skills: string;
  excluded: string;
  country: JobPreferences["country"];
  city: string;
  radiusKm: number;
  contracts: Contract[];
  remoteOnly: boolean;
  salaryMin: string;
  configured: boolean;
  seen: string[];
  matches: Match[];
  swipes: { day: string; count: number };
}

const EMPTY: Saved = {
  candidate: null,
  fileName: "",
  titles: "",
  skills: "",
  excluded: "",
  country: "fr",
  city: "",
  radiusKm: 25,
  contracts: [],
  remoteOnly: false,
  salaryMin: "",
  configured: false,
  seen: [],
  matches: [],
  swipes: { day: "", count: 0 },
};

const today = () => new Date().toLocaleDateString("sv-SE");

/** Critères transmis par une page /emploi ou une annonce : /swipe?metier=...&ville=...&pays=fr */
function criteriaFromUrl(): Partial<Saved> | null {
  const params = new URLSearchParams(window.location.search);
  const titles = (params.get("metier") || "").slice(0, 200);
  const city = (params.get("ville") || "").slice(0, 80);
  const country = params.get("pays");
  if (!titles && !city) return null;
  return {
    ...(titles ? { titles } : {}),
    city,
    ...(country === "fr" || country === "ca" ? { country } : {}),
  };
}

function load(): Saved {
  try {
    const saved = { ...EMPTY, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") } as Saved;
    // Une génération interrompue par la fermeture de la page peut être relancée
    saved.matches = saved.matches.map((m) => (m.status === "generating" || m.status === "waiting" ? { ...m, status: "failed" } : m));
    return { ...saved, ...criteriaFromUrl() };
  } catch {
    return { ...EMPTY, ...criteriaFromUrl() };
  }
}

/** Garde dans "Mes matchs" les modifications faites dans l'éditeur. */
export function replaceMatchApplication(previousId: string, application: ApplicationResult) {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    if (!Array.isArray(saved.matches)) return;
    saved.matches = saved.matches.map((m: Match) => (m.application?.id === previousId ? { ...m, application } : m));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch (e) {
    console.warn("Could not save the edited application", e);
  }
}

const input =
  "w-full rounded-md border border-white/15 bg-white/[0.06] px-3.5 py-3 text-sm text-white placeholder-white/40 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400";
const label = "block text-sm font-medium text-white/85 mb-1.5";
const primary =
  "inline-flex items-center justify-center gap-2 rounded-sm bg-emerald-500 hover:bg-emerald-400 px-6 py-3.5 text-sm font-bold text-[#0a0a0a] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed";

interface SwipeViewProps {
  signedIn: boolean;
  account: Account | null;
  /** Candidatures du compte, y compris celles créées sur un autre appareil */
  savedApplications: ApplicationResult[];
  onDeleteSaved: (id: string) => void;
  onPaywall: (reason: PaywallReason) => void;
  onNeedAccount: () => void;
  onAccountChange: () => void;
  onApplicationReady: (application: ApplicationResult) => void;
  onOpenApplication: (application: ApplicationResult) => void;
}

export const SwipeView: React.FC<SwipeViewProps> = ({ signedIn, account, savedApplications, onDeleteSaved, onPaywall, onNeedAccount, onAccountChange, onApplicationReady, onOpenApplication }) => {
  const { language } = useLanguage();
  const [data, setData] = useState<Saved>(load);
  const [step, setStep] = useState<Step>(() => (criteriaFromUrl() ? (data.candidate ? "preferences" : "profile") : data.configured ? "deck" : "profile"));
  const [offers, setOffers] = useState<MatchedOffer[]>([]);
  const [exit, setExit] = useState<{ id: string; direction: "left" | "right" } | null>(null);
  const [search, setSearch] = useState<"idle" | "loading" | "error" | "unavailable">("idle");
  const [parsing, setParsing] = useState(false);
  const [cvError, setCvError] = useState("");
  const [formError, setFormError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const searchId = useRef(0);

  const patch = useCallback((change: Partial<Saved>) => setData((d) => ({ ...d, ...change })), []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn("Could not save swipe data", e);
    }
  }, [data]);

  const isPaidUser = Boolean(account && account.plan !== "free");
  const left = account?.applicationsLeft;
  // La fenêtre ne s'ouvre d'elle-même qu'une fois par visite : on peut continuer à swiper
  const prompted = useRef({ account: false, applications: false });
  const afterSignIn = useRef<string | null>(null);
  const usedToday = data.swipes.day === today() ? data.swipes.count : 0;
  const remaining = isPaidUser ? Infinity : Math.max(0, FREE_SWIPES_PER_DAY - usedToday);

  // Les critères de l'adresse ne servent qu'une fois : un rechargement garde les choix du candidat
  useEffect(() => {
    if (criteriaFromUrl()) window.history.replaceState({}, "", window.location.pathname);
  }, []);

  // --- Profil ---------------------------------------------------------------
  const importCv = async (file?: File) => {
    if (!file) return;
    setParsing(true);
    setCvError("");
    try {
      const candidate = await parseCvFile(file);
      patch({ candidate, fileName: file.name, skills: candidate.skillsText, titles: data.titles || candidate.title });
    } catch (e: any) {
      setCvError(e.message);
    } finally {
      setParsing(false);
    }
  };

  // --- Offres ---------------------------------------------------------------
  const loadOffers = useCallback(async (d: Saved) => {
    const id = ++searchId.current;
    setSearch("loading");
    setOffers([]);
    const prefs: JobPreferences = {
      titles: splitList(d.titles).slice(0, 3),
      country: d.country,
      city: d.city.trim(),
      radiusKm: d.radiusKm,
      contracts: d.contracts,
      remoteOnly: d.remoteOnly,
      salaryMin: Number(d.salaryMin.replace(/\D/g, "")) || undefined,
      excluded: splitList(d.excluded),
      skills: splitList(d.skills),
    };
    try {
      let found: MatchedOffer[];
      if (DEMO) {
        found = rankOffers(DEMO_OFFERS, prefs);
      } else {
        const response = await fetch("/api/jobs/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(prefs),
        });
        if (id !== searchId.current) return;
        if (response.status === 503) return setSearch("unavailable");
        if (!response.ok) throw new Error(`Search returned ${response.status}`);
        found = (await response.json()).offers;
      }
      if (id !== searchId.current) return;
      setOffers(found.filter((o) => !d.seen.includes(o.id)));
      setSearch("idle");
    } catch (e) {
      console.error(e);
      if (id === searchId.current) setSearch("error");
    }
  }, []);

  useEffect(() => {
    if (data.configured) loadOffers(data);
    // Au premier affichage seulement : ensuite, la recherche est lancée par le formulaire
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submitPreferences = (e: React.FormEvent) => {
    e.preventDefault();
    if (splitList(data.titles).length === 0) return setFormError("Indique au moins un métier recherché.");
    setFormError("");
    const next = { ...data, configured: true };
    setData(next);
    setStep("deck");
    window.scrollTo({ top: 0 });
    loadOffers(next);
  };

  // --- Swipe ----------------------------------------------------------------
  const current = offers[0];

  const swipe = useCallback(
    (direction: "left" | "right") => {
      if (!current || exit || remaining <= 0) return;
      setExit({ id: current.id, direction });
      const status: Match["status"] = !data.candidate ? "no-cv" : !signedIn ? "no-account" : left === 0 ? "locked" : "waiting";
      if (direction === "right" && status === "no-account" && !prompted.current.account) {
        prompted.current.account = true;
        afterSignIn.current = current.id;
        onNeedAccount();
      } else if (direction === "right" && status === "locked" && !prompted.current.applications) {
        prompted.current.applications = true;
        onPaywall("applications");
      }
      setData((d) => ({
        ...d,
        seen: [...d.seen, current.id].slice(-2000),
        swipes: { day: today(), count: (d.swipes.day === today() ? d.swipes.count : 0) + 1 },
        matches:
          direction === "right"
            ? [{ offer: current, status }, ...d.matches]
            : d.matches,
      }));
      window.setTimeout(() => {
        setOffers((list) => list.filter((o) => o.id !== current.id));
        setExit(null);
      }, 280);
    },
    [current, exit, remaining, data.candidate, signedIn, left, onNeedAccount, onPaywall]
  );

  useEffect(() => {
    if (step !== "deck") return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.("input, textarea, select")) return;
      if (e.key === "ArrowRight") swipe("right");
      if (e.key === "ArrowLeft") swipe("left");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, swipe]);

  // --- Génération des candidatures, une à la fois -----------------------------
  const setMatch = (id: string, change: Partial<Match>) =>
    setData((d) => ({ ...d, matches: d.matches.map((m) => (m.offer.id === id ? { ...m, ...change } : m)) }));

  const busy = data.matches.some((m) => m.status === "generating");
  const nextId = busy ? undefined : [...data.matches].reverse().find((m) => m.status === "waiting")?.offer.id;

  useEffect(() => {
    const match = data.matches.find((m) => m.offer.id === nextId);
    if (!match || !data.candidate) return;
    const { offer } = match;
    setMatch(offer.id, { status: "generating" });
    requestApplication(
      { ...data.candidate, skillsText: data.skills },
      {
        jobTitle: offer.title,
        companyName: offer.company || "l'entreprise",
        companyAddress: offer.location,
        hiringManagerName: "",
        jobDescription: offer.description,
        jobUrl: offer.url,
      },
      { language, tone: "Professionnel & Axé Résultats" }
    )
      .then((application) => {
        setMatch(offer.id, { status: "ready", application });
        onApplicationReady(application);
        onAccountChange();
      })
      .catch((e) => {
        const code = e instanceof ApiError ? e.code : "";
        if (code === "LIMIT_REACHED") {
          setMatch(offer.id, { status: "locked" });
          onAccountChange();
          if (!prompted.current.applications) onPaywall("applications");
          prompted.current.applications = true;
        } else if (code === "AUTH_REQUIRED") {
          setMatch(offer.id, { status: "no-account" });
        } else {
          console.error("Generation failed", e);
          setMatch(offer.id, { status: "failed" });
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nextId]);

  // L'offre qui a demandé la connexion est préparée dès que le compte est ouvert
  useEffect(() => {
    if (!signedIn || !afterSignIn.current) return;
    setMatch(afterSignIn.current, { status: "waiting" });
    afterSignIn.current = null;
  }, [signedIn]);

  const prepare = (id: string) => {
    if (!signedIn) {
      afterSignIn.current = id;
      onNeedAccount();
    } else if (left === 0) {
      setMatch(id, { status: "locked" });
      onPaywall("applications");
    } else {
      setMatch(id, { status: "waiting" });
    }
  };

  const matchedIds = new Set(data.matches.map((m) => m.application?.id));
  const others = savedApplications.filter((a) => !matchedIds.has(a.id));
  const contractsCount = data.contracts.length;
  const visible = useMemo(() => offers.slice(0, 4), [offers]);

  return (
    <div className="landing-dark min-h-[calc(100svh-4rem)]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {DEMO && (
          <p className="mb-6 rounded-md border border-amber-400/40 bg-amber-400/10 px-4 py-2.5 text-sm text-amber-200">
            Aperçu : les offres et les entreprises affichées sont fictives.
          </p>
        )}

        {/* ---------------------------------------------------------------- Profil */}
        {step === "profile" && (
          <div className="max-w-xl mx-auto fade-up">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-balance">Commence par ton CV</h1>
            <p className="mt-3 text-white/65">Il sert à trouver les offres qui te correspondent, puis à préparer tes candidatures.</p>

            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                importCv(e.dataTransfer.files[0]);
              }}
              disabled={parsing}
              className="mt-8 w-full rounded-xl border-2 border-dashed border-white/25 hover:border-emerald-400 bg-white/[0.04] px-6 py-12 text-center transition-colors cursor-pointer"
            >
              {parsing ? <Loader2 className="w-8 h-8 mx-auto animate-spin text-emerald-400" /> : data.candidate ? <FileCheck className="w-8 h-8 mx-auto text-emerald-400" /> : <UploadCloud className="w-8 h-8 mx-auto text-emerald-400" />}
              <span className="block mt-3 font-semibold">
                {parsing ? "Lecture de ton CV..." : data.candidate ? data.fileName : "Glisse ton CV ici ou clique pour le choisir"}
              </span>
              <span className="block mt-1 text-sm text-white/55">
                {data.candidate && !parsing
                  ? `${data.candidate.fullName} : ${data.candidate.experiences.length} expérience(s), ${data.candidate.education.length} formation(s). Clique pour changer.`
                  : "PDF ou Word (.docx), 3 Mo maximum"}
              </span>
            </button>
            <input
              ref={fileRef}
              id="swipe-cv"
              type="file"
              accept=".pdf,.docx"
              className="hidden"
              onChange={(e) => {
                importCv(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            {cvError && <p role="alert" className="mt-3 text-sm text-rose-300">{cvError}</p>}

            <div className="mt-8 flex flex-col-reverse sm:flex-row items-center justify-between gap-4">
              {data.candidate ? <span /> : (
                <button type="button" onClick={() => setStep("preferences")} className="text-sm text-white/65 hover:text-white underline cursor-pointer">
                  Continuer sans CV pour l'instant
                </button>
              )}
              <button type="button" disabled={!data.candidate || parsing} onClick={() => setStep("preferences")} className={`${primary} w-full sm:w-auto`}>
                Mes préférences <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ----------------------------------------------------------- Préférences */}
        {step === "preferences" && (
          <form onSubmit={submitPreferences} className="max-w-2xl mx-auto fade-up">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-balance">Qu'est-ce que tu cherches ?</h1>
            <p className="mt-3 text-white/65">Seul le métier est obligatoire. Plus tu précises, plus le tri est fin.</p>

            <div className="mt-8 space-y-6">
              <div>
                <label htmlFor="sw-titles" className={label}>Métiers recherchés (3 maximum, séparés par des virgules)</label>
                <input id="sw-titles" className={input} value={data.titles} onChange={(e) => {
                    patch({ titles: e.target.value });
                    setFormError("");
                  }} placeholder="Chef de projet digital, Product owner" />
              </div>
              <div>
                <label htmlFor="sw-skills" className={label}>Tes compétences</label>
                <textarea id="sw-skills" rows={2} className={input} value={data.skills} onChange={(e) => patch({ skills: e.target.value })} placeholder="Gestion de projet, SEO, Figma" />
              </div>

              <div className="grid sm:grid-cols-[9rem_1fr_9rem] gap-4">
                <div>
                  <label htmlFor="sw-country" className={label}>Pays</label>
                  <select id="sw-country" className={`${input} [&>option]:text-black`} value={data.country} onChange={(e) => patch({ country: e.target.value as Saved["country"] })}>
                    <option value="fr">France</option>
                    <option value="ca">Canada</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="sw-city" className={label}>Ville</label>
                  <input id="sw-city" className={input} value={data.city} onChange={(e) => patch({ city: e.target.value })} placeholder="Tout le pays" />
                </div>
                <div>
                  <label htmlFor="sw-radius" className={label}>Rayon</label>
                  <select id="sw-radius" className={`${input} [&>option]:text-black`} value={data.radiusKm} onChange={(e) => patch({ radiusKm: Number(e.target.value) })} disabled={!data.city.trim()}>
                    {[10, 25, 50, 100].map((r) => <option key={r} value={r}>{r} km</option>)}
                  </select>
                </div>
              </div>

              <fieldset>
                <legend className={label}>Type de contrat {contractsCount === 0 && <span className="text-white/50">(tous)</span>}</legend>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(CONTRACT_LABELS) as Contract[]).map((c) => {
                    const on = data.contracts.includes(c);
                    return (
                      <button
                        key={c}
                        type="button"
                        aria-pressed={on}
                        onClick={() => patch({ contracts: on ? data.contracts.filter((x) => x !== c) : [...data.contracts, c] })}
                        className={`rounded-md border px-3.5 py-2 text-sm font-medium cursor-pointer transition-colors ${on ? "border-emerald-400 bg-emerald-400 text-[#0a0a0a]" : "border-white/20 text-white/80 hover:border-white/50"}`}
                      >
                        {CONTRACT_LABELS[c]}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="sw-salary" className={label}>Salaire minimum par an, brut ({data.country === "ca" ? "$ CA" : "€"})</label>
                  <input id="sw-salary" inputMode="numeric" className={input} value={data.salaryMin} onChange={(e) => patch({ salaryMin: e.target.value })} placeholder="Peu importe" />
                </div>
                <div>
                  <label htmlFor="sw-excluded" className={label}>Mots à éviter</label>
                  <input id="sw-excluded" className={input} value={data.excluded} onChange={(e) => patch({ excluded: e.target.value })} placeholder="prospection, déplacements" />
                </div>
              </div>

              <label className="flex items-center gap-3 text-sm font-medium cursor-pointer">
                <input type="checkbox" checked={data.remoteOnly} onChange={(e) => patch({ remoteOnly: e.target.checked })} className="w-5 h-5 accent-emerald-500" />
                Je cherche du télétravail
              </label>
            </div>

            {formError && <p role="alert" className="mt-5 text-sm text-rose-300">{formError}</p>}
            <div className="mt-8 flex items-center justify-between gap-4">
              <button type="button" onClick={() => setStep("profile")} className="inline-flex items-center gap-1.5 text-sm text-white/65 hover:text-white cursor-pointer">
                <ArrowLeft className="w-4 h-4" /> Mon CV
              </button>
              <button type="submit" id="sw-submit" className={primary}>Voir mes offres <ArrowRight className="w-4 h-4" /></button>
            </div>
          </form>
        )}

        {/* --------------------------------------------------- Barre commune */}
        {(step === "deck" || step === "matches") && (
          <div className="flex items-center justify-between gap-3 mb-6">
            <div className="flex rounded-md bg-white/[0.06] p-1 text-sm font-semibold">
              {(["deck", "matches"] as const).map((s) => (
                <button key={s} type="button" id={`sw-tab-${s}`} aria-pressed={step === s} onClick={() => setStep(s)} className={`rounded px-4 py-2 cursor-pointer ${step === s ? "bg-white text-[#141414]" : "text-white/70 hover:text-white"}`}>
                  {s === "deck" ? "Offres" : `Mes matchs${data.matches.length ? ` (${data.matches.length})` : ""}`}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setStep("preferences")} className="inline-flex items-center gap-2 text-sm text-white/75 hover:text-white cursor-pointer">
              <Settings2 className="w-4 h-4" /> <span className="hidden sm:inline">Préférences</span>
            </button>
          </div>
        )}

        {/* ----------------------------------------------------------------- Offres */}
        {step === "deck" && (
          <div className="max-w-md mx-auto">
            <div className="relative h-[min(600px,calc(100svh-24rem))] min-h-[400px]">
              {remaining <= 0 && !exit ? (
                <Panel title="C'est tout pour aujourd'hui">
                  <p>Tu as utilisé tes {FREE_SWIPES_PER_DAY} swipes gratuits. Reviens demain, ou continue maintenant.</p>
                  <button type="button" id="sw-unlock" onClick={() => onPaywall("swipes")} className={`${primary} mt-6`}>Swiper sans limite</button>
                </Panel>
              ) : search === "loading" ? (
                <Panel title="On cherche tes offres..."><p className="mb-5">On parcourt les pages carrières des entreprises. La première recherche peut prendre quelques secondes.</p><Loader2 className="w-7 h-7 mx-auto animate-spin text-emerald-400" /></Panel>
              ) : search === "unavailable" ? (
                <Panel title="Pas encore d'offres pour ce pays"><p>La recherche d'offres n'est pas encore ouverte ici. Tes préférences sont enregistrées.</p></Panel>
              ) : search === "error" ? (
                <Panel title="La recherche a échoué">
                  <p>Le service d'offres ne répond pas pour le moment.</p>
                  <button type="button" onClick={() => loadOffers(data)} className={`${primary} mt-6`}><RefreshCw className="w-4 h-4" /> Réessayer</button>
                </Panel>
              ) : visible.length === 0 ? (
                <Panel title="Tu as tout vu">
                  <p>Aucune autre offre ne correspond à tes critères. Élargis le rayon ou ajoute un métier.</p>
                  <button type="button" onClick={() => setStep("preferences")} className={`${primary} mt-6`}>Modifier mes préférences</button>
                </Panel>
              ) : (
                visible.map((offer, i) => {
                  const leaving = exit?.id === offer.id;
                  return <SwipeCard key={offer.id} offer={offer} isTop={i === 0} depth={leaving ? 0 : exit ? Math.max(0, i - 1) : i} exit={leaving ? exit.direction : null} onSwipe={swipe} />;
                })
              )}
            </div>

            {visible.length > 0 && remaining > 0 && (
              <>
                <div className="mt-10 flex items-center justify-center gap-8">
                  <button type="button" id="sw-pass" aria-label="Passer cette offre" onClick={() => swipe("left")} className="w-16 h-16 rounded-full border-2 border-rose-400 text-rose-400 hover:bg-rose-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer active:scale-95">
                    <X className="w-7 h-7" strokeWidth={2.5} />
                  </button>
                  <button type="button" id="sw-like" aria-label="Cette offre m'intéresse, préparer ma candidature" onClick={() => swipe("right")} className="w-16 h-16 rounded-full bg-emerald-500 text-[#0a0a0a] hover:bg-emerald-400 flex items-center justify-center transition-colors cursor-pointer active:scale-95">
                    <Heart className="w-7 h-7" strokeWidth={2.5} />
                  </button>
                </div>
                {!isPaidUser && <p className="mt-4 text-center text-sm text-white/55">{remaining} swipe{remaining > 1 ? "s" : ""} gratuit{remaining > 1 ? "s" : ""} aujourd'hui, {left ?? FREE_APPLICATIONS} candidature{(left ?? FREE_APPLICATIONS) > 1 ? "s" : ""} offerte{(left ?? FREE_APPLICATIONS) > 1 ? "s" : ""}</p>}
              </>
            )}
          </div>
        )}

        {/* ----------------------------------------------------------------- Matchs */}
        {step === "matches" && (
          <div>
            {account && data.matches.length > 0 && (
              <p id="sw-left" className="mb-4 text-sm text-white/65">
                {account.applicationsLeft} candidature{account.applicationsLeft > 1 ? "s" : ""} restante{account.applicationsLeft > 1 ? "s" : ""} sur {account.applicationsLimit}{account.trial ? " pendant l'essai" : account.plan === "pro" ? " ce mois-ci" : ""}
              </p>
            )}
            {data.matches.length + others.length === 0 && <p className="py-16 text-center text-white/65">Swipe une offre à droite : ta candidature se prépare ici.</p>}
            {!data.candidate && data.matches.length > 0 && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-md border border-white/15 px-4 py-3 text-sm">
                <span>Importe ton CV pour préparer tes candidatures.</span>
                <button type="button" onClick={() => setStep("profile")} className="font-semibold text-emerald-400 underline cursor-pointer">Ajouter mon CV</button>
              </div>
            )}
            <ul className="space-y-3">
              {data.matches.map((m) => (
                <li key={m.offer.id} className="rounded-xl border border-white/10 bg-white/[0.04] p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <h2 className="font-bold text-lg leading-snug">{m.offer.title}</h2>
                    <p className="text-sm text-white/65 mt-0.5">{[m.offer.company, m.offer.location, formatSalary(m.offer)].filter(Boolean).join(", ")}</p>
                    <SourceLabel offer={m.offer} className="!justify-start mt-1 text-white/50" />
                    {m.offer.partial && m.status === "ready" && (
                      <p className="mt-2 text-xs text-amber-200/90">Préparé à partir d'un extrait de l'annonce : relis l'offre complète avant de postuler.</p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 text-sm font-semibold">
                    {(m.status === "waiting" || m.status === "generating") && (
                      <span role="status" className="inline-flex items-center gap-2 text-white/70"><Loader2 className="w-4 h-4 animate-spin" /> Candidature en préparation</span>
                    )}
                    {data.candidate && ["failed", "no-cv", "no-account", "locked"].includes(m.status) && (
                      <button type="button" onClick={() => prepare(m.offer.id)} className="inline-flex items-center gap-2 rounded-sm border border-white/30 px-4 py-2.5 hover:bg-white/10 cursor-pointer">
                        {m.status === "failed" ? <RefreshCw className="w-4 h-4" /> : <FileCheck className="w-4 h-4" />} {m.status === "failed" ? "Échec, réessayer" : "Préparer mon CV et ma lettre"}
                      </button>
                    )}
                    {m.status === "ready" && m.application && (
                      <button type="button" onClick={() => onOpenApplication(m.application!)} className="rounded-sm bg-emerald-500 hover:bg-emerald-400 text-[#0a0a0a] px-4 py-2.5 cursor-pointer">Voir mon CV et ma lettre</button>
                    )}
                    {m.offer.url && (
                      <a href={m.offer.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-sm bg-white text-[#141414] px-4 py-2.5">Postuler <ExternalLink className="w-3.5 h-3.5" /></a>
                    )}
                    <button type="button" aria-label={`Retirer ${m.offer.title}`} onClick={() => {
                        patch({ matches: data.matches.filter((x) => x.offer.id !== m.offer.id) });
                        if (m.application) onDeleteSaved(m.application.id);
                      }} className="p-2 text-white/45 hover:text-rose-300 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </li>
              ))}
            </ul>
            {others.length > 0 && (
              <section className="mt-10">
                <h2 className="mb-3 text-lg font-bold">Enregistrées sur ton compte</h2>
                <ul className="space-y-2">
                  {others.map((a) => (
                    <li key={a.id} className="flex items-center gap-3 rounded-xl border border-white/10 px-5 py-3.5">
                      <button type="button" onClick={() => onOpenApplication(a)} className="flex-1 min-w-0 text-left cursor-pointer hover:text-emerald-400">
                        <span className="font-semibold">{a.targetJob.title}</span>
                        <span className="text-sm text-white/60">, {a.targetJob.company}</span>
                      </button>
                      <button type="button" aria-label={`Supprimer ${a.targetJob.title}`} onClick={() => onDeleteSaved(a.id)} className="p-2 text-white/45 hover:text-rose-300 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const Panel: React.FC<React.PropsWithChildren<{ title: string }>> = ({ title, children }) => (
  <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-white/15 bg-white/[0.04] p-8 text-center text-white/70">
    <h2 className="mb-3 text-xl font-bold text-white">{title}</h2>
    {children}
  </div>
);
