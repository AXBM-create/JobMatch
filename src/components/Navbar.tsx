/**
 * @file Navbar.tsx
 * @description Header de navigation principal pour JobMatch
 */

import React from "react";
import { Sparkles, PlusCircle, LogOut, Menu, X, ExternalLink, UserCheck } from "lucide-react";
import { ViewState, UserProfile } from "../types";
import { User, signOut, auth } from "../firebase";
import { Logo } from "./Logo";
import { LanguageSelector } from "./LanguageSelector";
import { useLanguage } from "../i18n/LanguageContext";
import { getExternalClientPortalUrl } from "../services/portalService";

interface NavbarProps {
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
  onNewApplication: () => void;
  user: User | null;
  userProfile?: UserProfile | null;
  onOpenAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  currentView, 
  onNavigate, 
  onNewApplication,
  user,
  userProfile,
  onOpenAuth
}) => {
  const { t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  // La landing est sombre : la navigation s'y adapte, les autres écrans restent clairs
  const dark = currentView === "landing" || currentView === "swipe";
  const linkClass = (active = false) =>
    `px-2.5 py-2 text-[13px] font-medium whitespace-nowrap transition-colors rounded-md cursor-pointer ${
      dark
        ? active
          ? "text-white"
          : "text-white/65 hover:text-white"
        : active
          ? "text-[#1A3A5C] font-bold bg-slate-100/80"
          : "text-slate-600 hover:text-[#1A3A5C] hover:bg-slate-50"
    }`;
  const mobileLinkClass = `block w-full text-left px-3 py-2.5 text-sm font-semibold rounded-lg cursor-pointer ${
    dark ? "text-white/90 hover:bg-white/10" : "text-slate-800 hover:bg-slate-100"
  }`;

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.error("Sign out error", e);
    }
  };

  const handleNavClick = (view: ViewState, anchor?: string) => {
    onNavigate(view);
    setMobileMenuOpen(false);
    if (anchor) {
      // Delay to ensure the target view is rendered in the DOM before scrolling
      setTimeout(() => {
        const el = document.getElementById(anchor);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 120);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <header className={`sticky top-0 z-40 backdrop-blur-md border-b ${
        dark ? `${mobileMenuOpen ? "bg-[#141414]" : "bg-[#141414]/95"} border-white/10` : "bg-white/95 border-slate-200/90"
      }`}>
      <div className={`${dark ? "max-w-[1440px] lg:px-16" : "max-w-7xl lg:px-8"} mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3`}>
        
        {/* Logo */}
        <div 
          onClick={() => handleNavClick("landing")}
          className="cursor-pointer transition-transform duration-200 active:scale-98"
          id="nav-logo"
        >
          <Logo size="md" showBadge={false} variant={dark ? "light" : "dark"} />
        </div>

        {/* Center Navigation Links */}
        <nav className="hidden xl:flex items-center gap-0.5">
          <button
            onClick={() => handleNavClick("landing")}
            id="nav-tab-landing"
            className={linkClass(currentView === "landing")}
          >
            {t("nav_home")}
          </button>

          <button onClick={() => handleNavClick("swipe")} id="nav-tab-swipe" className={linkClass(currentView === "swipe")}>
            {t("nav_swipe")}
          </button>

          <button
            onClick={() => handleNavClick("dashboard")}
            id="nav-tab-dashboard"
            className={linkClass(currentView === "dashboard" || currentView === "onboarding" || currentView === "editor")}
          >
            {t("nav_dashboard")}
          </button>

          <button
            onClick={() => handleNavClick("landing", "how-it-works")}
            id="nav-tab-how-it-works"
            className={linkClass()}
          >
            {t("nav_how_it_works")}
          </button>

          <button
            onClick={() => handleNavClick("pricing")}
            id="nav-tab-pricing"
            className={linkClass(currentView === "pricing")}
          >
            {t("nav_pricing")}
          </button>

          <button
            onClick={() => handleNavClick("guides")}
            id="nav-tab-guides"
            className={linkClass(currentView === "guides" || currentView === "ats-guide" || currentView === "long-tail-guide")}
          >
            Guides & Conseils ATS
          </button>

          <button
            onClick={() => handleNavClick("landing", "faq")}
            id="nav-tab-faq"
            className={linkClass()}
          >
            {t("nav_faq")}
          </button>

          {user && (
            <button
              onClick={() => handleNavClick("history")}
              id="nav-tab-history"
              className={linkClass(currentView === "history")}
            >
              {t("nav_history")}
            </button>
          )}

          {/* Lien vers l'espace client externe */}
          <a
            href={getExternalClientPortalUrl(user?.email || undefined)}
            target="_blank"
            rel="noopener noreferrer"
            id="nav-link-espace-client"
            className={`hidden 2xl:inline-flex items-center gap-1.5 ${linkClass()}`}
            title="Accéder à votre espace client (factures, gestion de l'abonnement)"
          >
            <span>Espace Client</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </a>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSelector variant="nav" dark={dark} />

          {user ? (
            <div className="flex items-center gap-2">
              <div className={`flex items-center gap-2 px-3 py-1 rounded-full border text-xs ${
                dark ? "bg-white/10 border-white/15 text-white" : "bg-slate-100 border-slate-200 text-slate-800"
              }`}>
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt="Photo de profil du compte utilisateur"
                    width="20"
                    height="20"
                    loading="lazy"
                    decoding="async"
                    className="w-5 h-5 rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-5 h-5 rounded-full bg-[#1A3A5C] text-white flex items-center justify-center text-[10px] font-bold">
                    {user.email ? user.email.charAt(0).toUpperCase() : "U"}
                  </div>
                )}
                <span className="max-w-[110px] truncate hidden sm:inline font-medium">{user.displayName || user.email}</span>
              </div>
              <button
                onClick={handleLogout}
                title={t("nav_logout")}
                className={`p-2 rounded-lg transition-colors cursor-pointer ${dark ? "text-white/65 hover:text-white hover:bg-white/10" : "text-slate-500 hover:text-red-600 hover:bg-red-50"}`}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              id="nav-btn-login"
              className={`hidden sm:block text-[13px] font-semibold px-2 py-2 transition-colors cursor-pointer ${dark ? "text-white/85 hover:text-white" : "text-slate-700 hover:text-[#1A3A5C]"}`}
            >
              {t("nav_login")}
            </button>
          )}

          {/* CTA Principal */}
          <button
            onClick={() => handleNavClick("swipe")}
            id="nav-btn-try-free"
            className={`hidden sm:flex text-[13px] font-semibold px-4 py-2 whitespace-nowrap transition-all active:scale-98 items-center gap-1.5 cursor-pointer ${
              dark
                ? "bg-emerald-500 hover:bg-emerald-400 text-[#0a0a0a] rounded-sm"
                : "bg-[#1A3A5C] hover:bg-[#132B45] text-white rounded-lg"
            }`}
          >
            <Sparkles className={`w-3.5 h-3.5 ${dark ? "" : "text-emerald-400"}`} />
            <span>{t("nav_try_free")}</span>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Menu"
            aria-expanded={mobileMenuOpen}
            className={`xl:hidden p-2 rounded-lg cursor-pointer ${dark ? "text-white" : "text-slate-600 hover:text-slate-900"}`}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className={`xl:hidden border-t px-4 pt-2 pb-4 space-y-1 ${dark ? "border-white/10 bg-[#141414]" : "border-slate-200 bg-white"}`}>
          <button
            onClick={() => handleNavClick("landing")}
            className={mobileLinkClass}
          >
            {t("nav_home")}
          </button>
          <button onClick={() => handleNavClick("swipe")} className={mobileLinkClass}>
            {t("nav_swipe")}
          </button>
          <button
            onClick={() => handleNavClick("dashboard")}
            className={mobileLinkClass}
          >
            {t("nav_dashboard")}
          </button>
          <button
            onClick={() => handleNavClick("landing", "how-it-works")}
            className={mobileLinkClass}
          >
            {t("nav_how_it_works")}
          </button>
          <button
            onClick={() => handleNavClick("pricing")}
            className={mobileLinkClass}
          >
            {t("nav_pricing")}
          </button>
          <button onClick={() => handleNavClick("guides")} className={mobileLinkClass}>
            Guides & Conseils ATS
          </button>
          <button
            onClick={() => handleNavClick("landing", "faq")}
            className={mobileLinkClass}
          >
            {t("nav_faq")}
          </button>
          {!user && (
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAuth();
              }}
              className={`${mobileLinkClass} sm:hidden`}
            >
              {t("nav_login")}
            </button>
          )}
          {user && (
            <button
              onClick={() => handleNavClick("history")}
              className={mobileLinkClass}
            >
              {t("nav_history")}
            </button>
          )}
          <a
            href={getExternalClientPortalUrl(user?.email || undefined)}
            target="_blank"
            rel="noopener noreferrer"
            id="mobile-nav-link-espace-client"
            className={`${mobileLinkClass} !flex items-center justify-between`}
          >
            <span className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-emerald-500" />
              <span>Espace Client</span>
            </span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </a>
        </div>
      )}
    </header>
  );
};
