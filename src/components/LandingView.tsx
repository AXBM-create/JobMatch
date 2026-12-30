/**
 * @file LandingView.tsx
 * @description ÉCRAN 1 : Landing Page Marketing et Présentation Produit JobMatch
 * 
 * Choix Techniques & SEO :
 * - Rendu Sémantique : Utilisation de balises HTML5 (<section>, <header>, <article>, <aside>, <details>, <summary>) pour un référencement naturel optimal.
 * - Hiérarchie Typographique : Un unique <h1> pour le bénéfice clé principal, suivi de <h2> descriptifs.
 * - Multilingue : Intégration complète via t(...) pour toutes les langues (FR, EN, ES, DE, IT, PT).
 * - Core Web Vitals : Lazy loading sur les éléments graphiques non critiques.
 */

import React, { useState } from "react";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  TrendingUp,
  FileCheck,
  UploadCloud,
  Link2,
  ChevronDown,
  Zap,
  Check,
  Award,
  Layers,
  ExternalLink,
  Lock,
  Globe
} from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import { HeroCvScene } from "./HeroCvScene";

interface LandingViewProps {
  onStart: () => void;
  onViewPricing: () => void;
  onQuickViewSample: () => void;
}

export const LandingView: React.FC<LandingViewProps> = ({
  onStart,
  onViewPricing,
  onQuickViewSample,
}) => {
  const { t } = useLanguage();
  const [activeFaqIndex, setActiveFaqIndex] = useState<number | null>(0);

  const faqItems = [
    {
      q: t("faq_q1"),
      a: t("faq_a1"),
    },
    {
      q: t("faq_q2"),
      a: t("faq_a2"),
    },
    {
      q: t("faq_q3"),
      a: t("faq_a3"),
    },
    {
      q: t("faq_q4"),
      a: t("faq_a4"),
    },
    {
      q: t("faq_q5"),
      a: t("faq_a5"),
    },
    {
      q: t("faq_q6"),
      a: t("faq_a6"),
    },
  ];

  return (
    <div className="landing-dark -mt-16 w-full overflow-hidden">
      {/* ========================================================================= */}
      {/* 1. HERO SECTION (H1 principal SEO + Preuve Sociale + Mockup Avant/Après) */}
      {/* ========================================================================= */}
      <section className="relative pt-16 overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-16 lg:min-h-[calc(100svh-1rem)] grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-center gap-10 pt-10 pb-14 lg:py-14">
          <div className="max-w-2xl">
            {/* Tag de confiance */}
            <div className="fade-up inline-flex items-center gap-2 text-emerald-400 text-xs sm:text-sm font-medium mb-5">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{t("hero_badge_confidence")}</span>
            </div>

            {/* H1 Principal SEO (Strictement Unique sur la page) */}
            <h1 className="landing-h1 fade-up font-bold uppercase text-white mb-6" style={{ animationDelay: ".1s" }}>
              {t("hero_h1_main")}{" "}
              <span className="block mt-3 text-balance text-[0.56em] leading-[1.2] tracking-[-0.03em] text-emerald-400">
                {t("hero_h1_highlight")}
              </span>
            </h1>

            {/* Sous-titre rassurant et orienté résultat */}
            <p className="fade-up text-base lg:text-lg text-white/70 font-light leading-relaxed max-w-xl mb-8" style={{ animationDelay: ".25s" }}>
              {t("hero_desc")}
            </p>

            {/* CTA Principal & Actions */}
            <div className="fade-up flex flex-col sm:flex-row sm:flex-wrap gap-3 mb-8" style={{ animationDelay: ".4s" }}>
              <button
                onClick={onStart}
                id="hero-cta-start"
                className="px-6 py-4 bg-emerald-500 hover:bg-emerald-400 text-[#0a0a0a] font-bold text-sm rounded-sm transition-all flex items-center justify-center gap-2.5 active:scale-[0.97] cursor-pointer"
              >
                <span>{t("hero_cta_free")}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <button
                onClick={onQuickViewSample}
                id="hero-cta-sample"
                className="px-6 py-4 bg-white hover:bg-white/90 text-[#1a1a1a] font-bold text-sm rounded-sm transition-all flex items-center justify-center active:scale-[0.97] cursor-pointer"
              >
                <span>{t("hero_cta_sample")}</span>
              </button>
            </div>

            {/* Preuve Sociale Immédiate sous le CTA */}
            <div className="fade-up flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-white/65" style={{ animationDelay: ".55s" }}>
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>{t("hero_proof_count")}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                <span>{t("hero_proof_rgpd")}</span>
              </div>
            </div>
          </div>

          <HeroCvScene />
        </div>

        {/* ========================================================================= */}
        {/* MOCKUP VISUEL COMPARATIF AVANT / APRÈS (Démonstration d'efficacité) */}
        {/* ========================================================================= */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 md:pb-28">
          <div className="bg-[#1a1a1a] rounded-xl border border-white/10 overflow-hidden p-4 sm:p-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 mb-6 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs sm:text-sm font-bold text-white">
                  {t("hero_card_engine")}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-white/70 bg-white/5 px-3 py-1.5 rounded-md border border-white/10">
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                <span>{t("hero_card_guarantee")}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
              {/* Carte Avant (CV Standard) */}
              <div className="bg-rose-500/[0.07] rounded-xl p-5 sm:p-6 border border-rose-400/25 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-rose-300 bg-rose-500/15 px-2.5 py-1 rounded">
                      {t("hero_card_standard_title")}
                    </span>
                    <span className="text-xs font-bold text-rose-300 px-2.5 py-1 rounded-full border border-rose-400/30">
                      {t("hero_card_standard_score")}
                    </span>
                  </div>
                  <p className="text-xs text-white/65 leading-relaxed italic mb-4">
                    {t("hero_card_standard_text")}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-rose-400/25 text-[11px] text-rose-300 flex items-center gap-1.5 font-medium">
                  <span>{t("hero_card_standard_risk")}</span>
                </div>
              </div>

              {/* Carte Après (JobMatch Optimisé) */}
              <div className="bg-emerald-500/[0.08] rounded-xl p-5 sm:p-6 border-2 border-emerald-500/70 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 bg-emerald-500/15 px-2.5 py-1 rounded">
                      {t("hero_card_optimized_title")}
                    </span>
                    <span className="text-xs font-bold text-emerald-300 px-2.5 py-1 rounded-full border border-emerald-500/40">
                      {t("hero_card_optimized_score")}
                    </span>
                  </div>
                  <div className="text-xs text-white/90 leading-relaxed font-medium mb-3">
                    <p className="mb-2 text-white/65 text-[11px] uppercase tracking-wider font-semibold">
                      {t("hero_card_optimized_label")}
                    </p>
                    <p className="text-white/90 bg-black/30 p-2.5 rounded-md border border-emerald-500/30">
                      {t("hero_card_optimized_text")}
                    </p>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-emerald-500/30 text-[11px] text-emerald-300 flex items-center gap-1.5 font-semibold">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{t("hero_card_optimized_win")}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. SECTION COMMENT ÇA MARCHE (3 étapes avec cartes numérotées) */}
      {/* ========================================================================= */}
      <section id="how-it-works" className="py-16 md:py-24 bg-[#1a1a1a] border-y border-white/10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              {t("steps_badge")}
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mt-3 mb-4">
              {t("steps_title")}
            </h2>
            <p className="text-sm sm:text-base text-white/65">
              {t("steps_subtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {/* Étape 1 */}
            <div className="bg-white/[0.04] rounded-xl p-6 sm:p-8 border border-white/10 relative hover:border-emerald-500/50 transition-colors flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-white/10 text-white flex items-center justify-center font-bold text-lg mb-5 shadow-sm">
                  1
                </div>
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-3">
                  <Link2 className="w-5 h-5" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-white mb-2">
                  {t("step_1_title")}
                </h3>
                <p className="text-sm text-white/65 leading-relaxed">
                  {t("step_1_desc")}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/10 text-xs text-white/60 font-medium flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>LinkedIn, Indeed, Welcome to the Jungle, InfoJobs...</span>
              </div>
            </div>

            {/* Étape 2 */}
            <div className="bg-white/[0.04] rounded-xl p-6 sm:p-8 border border-white/10 relative hover:border-emerald-500/50 transition-colors flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-white/10 text-white flex items-center justify-center font-bold text-lg mb-5 shadow-sm">
                  2
                </div>
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-3">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-white mb-2">
                  {t("step_2_title")}
                </h3>
                <p className="text-sm text-white/65 leading-relaxed">
                  {t("step_2_desc")}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/10 text-xs text-white/60 font-medium flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Score ATS calculé pour chaque offre</span>
              </div>
            </div>

            {/* Étape 3 */}
            <div className="bg-white/[0.04] rounded-xl p-6 sm:p-8 border border-white/10 relative hover:border-emerald-500/50 transition-colors flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-emerald-500 text-[#0a0a0a] flex items-center justify-center font-bold text-lg mb-5 shadow-sm">
                  3
                </div>
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-3">
                  <FileCheck className="w-5 h-5" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-white mb-2">
                  {t("step_3_title")}
                </h3>
                <p className="text-sm text-white/65 leading-relaxed">
                  {t("step_3_desc")}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/10 text-xs text-white/60 font-medium flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>PDF Haute Résolution + Édition en direct</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. SECTION BÉNÉFICES CLÉS (Grille 4 colonnes) */}
      {/* ========================================================================= */}
      <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            {t("features_badge")}
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mt-3 mb-3">
            {t("features_title")}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Bénéfice 1 */}
          <div className="bg-white/[0.04] rounded-xl p-6 border border-white/10 hover:border-emerald-500/50 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">{t("feature_speed_title")}</h3>
            <p className="text-xs sm:text-sm text-white/65 leading-relaxed">
              {t("feature_speed_desc")}
            </p>
          </div>

          {/* Bénéfice 2 */}
          <div className="bg-white/[0.04] rounded-xl p-6 border border-white/10 hover:border-emerald-500/50 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">{t("feature_ats_title")}</h3>
            <p className="text-xs sm:text-sm text-white/65 leading-relaxed">
              {t("feature_ats_desc")}
            </p>
          </div>

          {/* Bénéfice 3 */}
          <div className="bg-white/[0.04] rounded-xl p-6 border border-white/10 hover:border-emerald-500/50 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4">
              <Globe className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">{t("feature_multilang_title")}</h3>
            <p className="text-xs sm:text-sm text-white/65 leading-relaxed">
              {t("feature_multilang_desc")}
            </p>
          </div>

          {/* Bénéfice 4 */}
          <div className="bg-white/[0.04] rounded-xl p-6 border border-white/10 hover:border-emerald-500/50 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">{t("feature_edit_title")}</h3>
            <p className="text-xs sm:text-sm text-white/65 leading-relaxed">
              {t("feature_edit_desc")}
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. SECTION FAQ (Accordéon interactif + Balisage SEO Schema.org FAQPage) */}
      {/* ========================================================================= */}
      <section
        id="faq"
        className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto"
        itemScope
        itemType="https://schema.org/FAQPage"
      >
        <div className="text-center mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            {t("faq_badge")}
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mt-3 mb-3">
            {t("faq_title")}
          </h2>
        </div>

        <div className="space-y-3.5">
          {faqItems.map((item, index) => {
            const isOpen = activeFaqIndex === index;
            return (
              <div
                key={index}
                className="bg-white/[0.04] rounded-lg border border-white/10 overflow-hidden transition-all"
                itemScope
                itemProp="mainEntity"
                itemType="https://schema.org/Question"
              >
                <button
                  type="button"
                  onClick={() => setActiveFaqIndex(isOpen ? null : index)}
                  className="w-full px-5 py-4 text-left font-semibold text-white flex items-center justify-between gap-4 cursor-pointer hover:bg-white/5 transition-colors"
                >
                  <span className="text-sm sm:text-base" itemProp="name">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-white/60 shrink-0 transition-transform duration-200 ${
                      isOpen ? "transform rotate-180 text-white" : ""
                    }`}
                  />
                </button>
                {isOpen ? (
                  <div
                    className="px-5 pb-5 pt-1 text-sm text-white/65 leading-relaxed border-t border-white/10 "
                    itemScope
                    itemProp="acceptedAnswer"
                    itemType="https://schema.org/Answer"
                  >
                    <div itemProp="text">{item.a}</div>
                  </div>
                ) : (
                  <div
                    className="hidden"
                    itemScope
                    itemProp="acceptedAnswer"
                    itemType="https://schema.org/Answer"
                  >
                    <meta itemProp="text" content={item.a} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. CTA FINAL AVANT FOOTER */}
      {/* ========================================================================= */}
      <section className="py-20 md:py-28 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#141414] to-[#0b2a20] text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight mb-4">
            {t("cta_banner_title")}
          </h2>
          <p className="text-sm sm:text-base text-white/75 max-w-xl mx-auto mb-8 font-normal">
            {t("cta_banner_desc")}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={onStart}
              className="w-full sm:w-auto px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-[#0a0a0a] font-bold text-base rounded-sm transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
            >
              <span>{t("cta_banner_btn")}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onViewPricing}
              className="w-full sm:w-auto px-6 py-4 bg-transparent hover:bg-white/10 text-white border border-white/30 font-medium text-sm rounded-sm transition-colors cursor-pointer"
            >
              <span>{t("nav_pricing")}</span>
            </button>
          </div>

          <p className="text-xs text-white/60 mt-5">
            {t("hero_proof_rgpd")} • {t("pricing_starter_desc")}
          </p>
        </div>
      </section>
    </div>
  );
};
