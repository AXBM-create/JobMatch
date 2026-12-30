/** Scène du hero : une pile d'offres (fictives) qui se swipe toute seule. Décorative. */
import React, { useEffect, useState } from "react";
import { Heart, MapPin, X } from "lucide-react";

const CARDS = [
  { title: "Product Designer", company: "Atelier Boréal", place: "Lyon", score: 92, tags: ["Figma", "UX", "Design system"], like: true },
  { title: "Data Analyst", company: "Rivage Studio", place: "Montréal", score: 47, tags: ["SQL", "Python"], like: false },
  { title: "Product Manager", company: "Fabrique Lumen", place: "Paris", score: 88, tags: ["Agile", "Roadmap", "SaaS"], like: true },
  { title: "UX Researcher", company: "Maison Cerisier", place: "Québec", score: 84, tags: ["UX", "Interviews"], like: true },
];

export const HeroSwipeScene: React.FC = () => {
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(
      () => {
        if (leaving) setIndex((i) => (i + 1) % CARDS.length);
        setLeaving(!leaving);
      },
      leaving ? 650 : 2100
    );
    return () => window.clearTimeout(id);
  }, [leaving, index]);

  const active = CARDS[index];

  return (
    <div className="swipe-scene" aria-hidden="true">
      <div className="swipe-glow" />
      {CARDS.map((card, i) => {
        const depth = (i - index + CARDS.length) % CARDS.length;
        const out = depth === 0 && leaving;
        const shown = leaving && depth > 0 ? depth - 1 : depth;
        const transform = out
          ? `translateX(${card.like ? 130 : -130}%) rotate(${card.like ? 16 : -16}deg)`
          : `translateY(${shown * 20}px) scale(${1 - shown * 0.06})`;
        return (
          <div key={card.title} className="swipe-card" style={{ transform, zIndex: 10 - depth, opacity: out || shown > 2 ? 0 : 1 }}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-2xl font-bold leading-tight">{card.title}</div>
                <div className="mt-1 text-sm text-slate-600">{card.company}</div>
              </div>
              <div className={`text-3xl font-bold tabular-nums ${card.score > 70 ? "text-emerald-600" : "text-slate-400"}`}>{card.score}%</div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-sm text-slate-600"><MapPin className="w-4 h-4" />{card.place}</div>
            <div className="mt-6 flex flex-wrap gap-2">
              {card.tags.map((tag) => <span key={tag} className="rounded bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-900">{tag}</span>)}
            </div>
            <div className="mt-6 space-y-2.5">
              {[100, 92, 97, 64].map((w) => <div key={w} className="h-2 rounded-sm bg-slate-200" style={{ width: `${w}%` }} />)}
            </div>
          </div>
        );
      })}
      <div className="swipe-actions">
        <span className={`border-2 border-rose-400 ${leaving && !active.like ? "bg-rose-400 text-white scale-110" : "text-rose-400"}`}><X className="w-6 h-6" strokeWidth={2.5} /></span>
        <span className={`bg-emerald-500 text-[#0a0a0a] ${leaving && active.like ? "scale-125" : ""}`}><Heart className="w-6 h-6" strokeWidth={2.5} /></span>
      </div>
    </div>
  );
};
