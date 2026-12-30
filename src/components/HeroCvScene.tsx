/**
 * @file HeroCvScene.tsx
 * @description Scène animée du hero : un CV et une lettre se génèrent en direct,
 * les mots-clés de l'offre s'intègrent et le score ATS monte.
 * Purement décoratif (aria-hidden) : aucun contenu SEO n'en dépend.
 */

import React, { useEffect, useRef, useState } from "react";
import { Check, FileText, Sparkles } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import { DEFAULT_ALEXANDRE_DUBOIS } from "../data/mockData";

const LAST_STEP = 12; // fin de la génération
const LOOP_STEPS = 24; // pause sur le CV terminé avant de recommencer
const STEP_MS = 420;
const START_SCORE = 42;
const END_SCORE = 96;

const KEYWORDS = DEFAULT_ALEXANDRE_DUBOIS.matchedKeywords.slice(0, 4);
const [FIRST_NAME, LAST_NAME] = DEFAULT_ALEXANDRE_DUBOIS.resume.personalInfo.fullName.split(" ");
const ROLE = DEFAULT_ALEXANDRE_DUBOIS.targetJob.title;

export const HeroCvScene: React.FC = () => {
  const { t } = useLanguage();
  const tiltRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);

  // Boucle de génération (figée sur le CV terminé si l'utilisateur réduit les animations)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStep(LAST_STEP);
      return;
    }
    const id = window.setInterval(() => setStep((s) => (s + 1) % LOOP_STEPS), STEP_MS);
    return () => window.clearInterval(id);
  }, []);

  // Inclinaison 3D qui suit la souris
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const onMove = (e: PointerEvent) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      tiltRef.current?.style.setProperty("--tilt-x", `${(-y * 10).toFixed(2)}deg`);
      tiltRef.current?.style.setProperty("--tilt-y", `${(x * 16).toFixed(2)}deg`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const progress = Math.min(step / LAST_STEP, 1);
  const done = progress === 1;
  const score = Math.round(START_SCORE + (END_SCORE - START_SCORE) * progress);
  // Réutilise le libellé traduit ("Score ATS : 96%") sans le nombre
  const scoreLabel = t("hero_card_optimized_score").replace(/\s*:?\s*\d+\s*%/, "");

  const line = (at: number, width: string, className = "bg-slate-200") => (
    <span
      className={`cv-line ${className}`}
      style={{ width, transform: `scaleX(${step >= at ? 1 : 0})` }}
    />
  );

  return (
    <div className="cv-scene" aria-hidden="true">
      <div className="cv-glow" />
      <div className="cv-tilt" ref={tiltRef}>
        {/* Lettre de motivation, derrière le CV */}
        <div className="cv-sheet cv-letter">
          {line(3, "38%", "bg-slate-400")}
          <span className="block h-3" />
          {["96%", "90%", "94%", "62%"].map((w, i) => (
            <React.Fragment key={w}>{line(4 + i, w)}</React.Fragment>
          ))}
          <span className="block h-2" />
          {["92%", "97%", "88%", "45%"].map((w, i) => (
            <React.Fragment key={w}>{line(7 + i, w)}</React.Fragment>
          ))}
        </div>

        {/* CV */}
        <div className="cv-sheet cv-resume">
          <div className="flex items-center gap-3 pb-3 mb-3 border-b-2 border-emerald-500">
            <div className="w-11 h-11 rounded-full bg-[#1A3A5C] text-white flex items-center justify-center text-sm font-bold shrink-0">
              {FIRST_NAME[0]}
              {LAST_NAME[0]}
            </div>
            <div className="min-w-0">
              <div className="text-[15px] font-bold text-slate-900 leading-tight">
                {FIRST_NAME} {LAST_NAME}
              </div>
              <div className="text-[11px] font-medium text-emerald-700">{ROLE}</div>
            </div>
          </div>

          {line(1, "34%", "bg-[#1A3A5C]")}
          {line(1, "100%")}
          {line(2, "93%")}
          {line(2, "70%")}
          <span className="block h-3" />

          {line(3, "42%", "bg-[#1A3A5C]")}
          {line(4, "96%")}
          {line(5, "58%", "bg-emerald-300")}
          {line(5, "88%")}
          {line(6, "100%")}
          {line(7, "46%", "bg-emerald-300")}
          <span className="block h-3" />

          {line(8, "30%", "bg-[#1A3A5C]")}
          <div className="flex flex-wrap gap-1.5 mt-2">
            {KEYWORDS.map((k, i) => (
              <span key={k} className={`cv-chip ${step >= 8 + i ? "is-on" : ""}`}>
                <Check className="w-2.5 h-2.5" strokeWidth={3} />
                {k}
              </span>
            ))}
          </div>

          {!done && <span className="cv-scan" style={{ top: `${8 + progress * 86}%` }} />}
        </div>

        {/* Score ATS */}
        <div className="cv-score">
          <svg viewBox="0 0 64 64" className="w-14 h-14 -rotate-90 shrink-0">
            <circle cx="32" cy="32" r="27" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="6" />
            <circle
              cx="32"
              cy="32"
              r="27"
              fill="none"
              stroke="#34d399"
              strokeWidth="6"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={`${score} 100`}
              style={{ transition: `stroke-dasharray ${STEP_MS}ms linear` }}
            />
          </svg>
          <div>
            <div className="text-2xl font-bold text-white leading-none tabular-nums">{score}%</div>
            <div className="text-[11px] text-white/60 mt-1">{scoreLabel}</div>
          </div>
        </div>

        {/* Documents générés */}
        <div className={`cv-ready ${done ? "is-on" : ""}`}>
          {done ? <FileText className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
          <span>PDF</span>
        </div>
      </div>
    </div>
  );
};
