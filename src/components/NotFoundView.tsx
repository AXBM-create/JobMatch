import React, { useEffect } from "react";
import { ArrowRight } from "lucide-react";
import { SITE_URL, updateDOMMetaTags } from "../seo/metadata";

interface NotFoundViewProps {
  onNavigateHome: () => void;
  onNavigateSwipe: () => void;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({ onNavigateHome, onNavigateSwipe }) => {
  useEffect(() => {
    updateDOMMetaTags({
      title: "Page introuvable | JobMatch",
      description: "Cette page n'existe pas ou a été déplacée.",
      keywords: ["JobMatch"],
      canonicalUrl: `${SITE_URL}/404`,
      ogImage: "",
      robots: "noindex, follow",
    });
  }, []);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-16 text-center">
      <h1 className="text-3xl sm:text-4xl font-bold text-[#1A3A5C]">Cette page n'existe plus</h1>
      <p className="mt-3 max-w-md text-slate-600">L'adresse est incorrecte ou la page a été retirée.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button onClick={onNavigateSwipe} className="inline-flex items-center gap-2 rounded-sm bg-emerald-500 hover:bg-emerald-400 px-6 py-3.5 text-sm font-bold text-[#0a0a0a] cursor-pointer">
          Voir les offres <ArrowRight className="w-4 h-4" />
        </button>
        <button onClick={onNavigateHome} className="rounded-sm border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-slate-800 hover:bg-slate-50 cursor-pointer">Accueil</button>
      </div>
    </div>
  );
};
