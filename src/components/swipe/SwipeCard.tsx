import React from "react";
import { motion, useMotionValue, useTransform } from "motion/react";
import { Check, HelpCircle, MapPin, X } from "lucide-react";
import type { MatchedOffer } from "../../../lib/jobMatching";

const SWIPE_DISTANCE = 110;
const SWIPE_VELOCITY = 600;

export const formatSalary = (o: MatchedOffer) => {
  if (!o.salaryMin && !o.salaryMax) return null;
  const n = (v: number) => Math.round(v).toLocaleString("fr-FR");
  const unit = o.currency === "CAD" ? "$ CA" : "€";
  return o.salaryMin && o.salaryMax && o.salaryMin !== o.salaryMax
    ? `${n(o.salaryMin)} à ${n(o.salaryMax)} ${unit} / an`
    : `${n((o.salaryMax ?? o.salaryMin)!)} ${unit} / an`;
};

/** Adzuna impose cette mention cliquable, d'au moins 116 x 23 px, sur chaque offre affichée. */
export const SourceLabel: React.FC<{ offer: MatchedOffer; className?: string }> = ({ offer, className = "" }) => {
  const base = `inline-flex items-center justify-center min-w-[116px] min-h-[23px] text-xs ${className}`;
  if (offer.source === "adzuna")
    return (
      <span className={base}>
        Offres par&nbsp;
        <a href={offer.currency === "CAD" ? "https://www.adzuna.ca" : "https://www.adzuna.fr"} target="_blank" rel="noopener noreferrer" className="underline font-semibold">
          Adzuna
        </a>
      </span>
    );
  if (offer.source === "career-page") return <span className={base}>Page carrière de {offer.company}</span>;
  return <span className={base}>{offer.source === "france-travail" ? "Source : France Travail" : "Offre fictive"}</span>;
};

interface SwipeCardProps {
  offer: MatchedOffer;
  /** Direction de sortie, décidée par le parent (boutons, clavier) */
  exit: "left" | "right" | null;
  isTop: boolean;
  depth: number;
  onSwipe: (direction: "left" | "right") => void;
}

export const SwipeCard: React.FC<SwipeCardProps> = ({ offer, exit, isTop, depth, onSwipe }) => {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-260, 260], [-14, 14]);
  const likeOpacity = useTransform(x, [30, SWIPE_DISTANCE], [0, 1]);
  const passOpacity = useTransform(x, [-SWIPE_DISTANCE, -30], [1, 0]);
  const salary = formatSalary(offer);

  return (
    <motion.article
      className={`absolute inset-0 flex flex-col rounded-2xl bg-white text-slate-900 overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.45)] ${isTop ? "cursor-grab active:cursor-grabbing" : ""}`}
      style={{ x, rotate, zIndex: 10 - depth, touchAction: "pan-y" }}
      initial={false}
      animate={exit ? { x: exit === "right" ? 700 : -700, opacity: 0 } : { x: 0, y: depth * 12, scale: 1 - depth * 0.045, opacity: depth > 2 ? 0 : 1 }}
      transition={exit ? { duration: 0.28, ease: "easeIn" } : { type: "spring", stiffness: 380, damping: 34 }}
      drag={isTop && !exit ? "x" : false}
      dragSnapToOrigin
      dragElastic={0.9}
      onDragEnd={(_, info) => {
        if (info.offset.x > SWIPE_DISTANCE || info.velocity.x > SWIPE_VELOCITY) onSwipe("right");
        else if (info.offset.x < -SWIPE_DISTANCE || info.velocity.x < -SWIPE_VELOCITY) onSwipe("left");
      }}
      aria-hidden={!isTop}
      inert={!isTop}
    >
      <motion.span style={{ opacity: likeOpacity }} className="absolute top-6 left-5 z-10 -rotate-12 rounded-md border-4 border-emerald-500 px-3 py-1 text-xl font-bold text-emerald-600 bg-white pointer-events-none">
        ÇA ME PLAÎT
      </motion.span>
      <motion.span style={{ opacity: passOpacity }} className="absolute top-6 right-5 z-10 rotate-12 rounded-md border-4 border-rose-500 px-3 py-1 text-xl font-bold text-rose-600 bg-white pointer-events-none">
        PASSER
      </motion.span>

      <header className="p-6 pb-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold leading-tight text-balance">{offer.title}</h2>
            <p className="mt-1 text-sm font-medium text-slate-600">{offer.company || "Entreprise non précisée"}</p>
          </div>
          <div className="shrink-0 text-right">
            <div className="text-2xl font-bold text-emerald-600 tabular-nums leading-none">{offer.score}%</div>
            <div className="mt-1 text-[11px] text-slate-500">d'affinité</div>
          </div>
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-sm text-slate-600">
          <MapPin className="w-4 h-4 shrink-0" />
          {offer.location || "Lieu non précisé"}
        </p>
        {salary && <p className="mt-1.5 text-base font-semibold">{salary}</p>}
      </header>

      <ul className="px-6 pb-4 space-y-1.5 text-sm">
        {offer.reasons.map((r) => (
          <li key={r.label} className={`flex items-start gap-2 ${r.status === "yes" ? "text-slate-800" : "text-slate-500"}`}>
            {r.status === "yes" ? (
              <Check className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" strokeWidth={3} />
            ) : r.status === "no" ? (
              <X className="w-4 h-4 mt-0.5 shrink-0 text-rose-500" strokeWidth={3} />
            ) : (
              <HelpCircle className="w-4 h-4 mt-0.5 shrink-0 text-slate-400" />
            )}
            <span>{r.label}</span>
          </li>
        ))}
      </ul>

      <div className="flex-1 min-h-0 overflow-y-auto border-t border-slate-200 px-6 py-4 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
        {offer.description}
      </div>

      <footer className="flex items-center justify-between gap-3 border-t border-slate-200 px-4 py-2 text-slate-500">
        <SourceLabel offer={offer} />
        {offer.url && (
          <a href={offer.url} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold underline">
            Voir l'annonce
          </a>
        )}
      </footer>
    </motion.article>
  );
};
