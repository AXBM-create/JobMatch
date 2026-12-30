import React, { useCallback, useEffect, useRef, useState } from "react";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { LandingView } from "./components/LandingView";
import { SwipeView, replaceMatchApplication } from "./components/swipe/SwipeView";
import { GeneratedDocsView } from "./components/GeneratedDocsView";
import { PricingView } from "./components/PricingView";
import { RegenerateModal } from "./components/RegenerateModal";
import { SendApplicationModal } from "./components/SendApplicationModal";
import { AuthModal } from "./components/AuthModal";
import { LegalModal } from "./components/LegalModal";
import { NotFoundView } from "./components/NotFoundView";
import { ApplicationResult, ViewState } from "./types";
import { auth, onAuthStateChanged, User } from "./firebase";
import {
  deleteApplicationFromFirestore,
  loadUserApplicationsFromFirestore,
  saveApplicationToFirestore,
} from "./services/firestoreService";
import { isValidApplication } from "./utils/application";
import { METADATA_DICTIONARY, updateDOMMetaTags } from "./seo/metadata";
import { trackEvent, trackPageView } from "./utils/analytics";
import { ApiError, fetchAccount, openCheckout } from "./utils/api";
import { TrialModal } from "./components/TrialModal";
import { Paywall, type PaywallReason } from "./components/Paywall";
import { useLanguage } from "./i18n/LanguageContext";
import { pricingTexts } from "./i18n/pricing";
import { PLANS, type Account, type PlanId } from "../lib/plans";

const PATHS: Partial<Record<ViewState, string>> = { landing: "/", swipe: "/swipe", pricing: "/pricing" };

/** Les anciennes adresses du générateur mènent aux offres */
const viewFromPath = (): ViewState => {
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, "") || "/";
  if (path === "/") return "landing";
  if (path === "/pricing") return "pricing";
  if (["/swipe", "/onboarding", "/generator", "/history"].includes(path)) return "swipe";
  return "not-found";
};

export default function App() {
  const [currentView, setCurrentView] = useState<ViewState>(viewFromPath);
  const [currentApplication, setCurrentApplication] = useState<ApplicationResult | null>(null);
  // Candidatures enregistrées sur le compte (autres appareils, anciennes versions)
  const [savedApplications, setSavedApplications] = useState<ApplicationResult[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const { language } = useLanguage();
  // Formule et candidatures restantes, toujours calculées par le serveur
  const [account, setAccount] = useState<Account | null>(null);
  const [paywall, setPaywall] = useState<PaywallReason | null>(null);
  const [checkoutError, setCheckoutError] = useState("");
  const [paymentReturn, setPaymentReturn] = useState<string | null>(() => new URLSearchParams(window.location.search).get("paiement"));
  const accountRequest = useRef(0);
  const pendingPlan = useRef<{ plan: PlanId; trial: boolean } | null>(null);
  const [showTrial, setShowTrial] = useState(false);
  // Pas d'essai proposé tant que le paiement est fermé : le bouton mène alors aux offres
  const [paymentsOpen, setPaymentsOpen] = useState(false);
  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((h) => setPaymentsOpen(h.payments === "test" || h.payments === "live"))
      .catch(() => {});
  }, []);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showRegenerateModal, setShowRegenerateModal] = useState(false);
  const [showSendModal, setShowSendModal] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState<"cgv" | "privacy" | "mentions" | null>(null);

  const navigate = (view: ViewState) => {
    setCurrentView(view);
    const path = PATHS[view];
    if (path && window.location.pathname !== path) window.history.pushState({}, "", path);
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    const onPopState = () => setCurrentView(viewFromPath());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    return onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setAccount(null);
        setSavedApplications([]);
        return;
      }
      refreshAccount();
      setSavedApplications((await loadUserApplicationsFromFirestore(currentUser.uid)).filter(isValidApplication));
    });
  }, []);

  const refreshAccount = useCallback(async () => {
    const id = ++accountRequest.current;
    try {
      const next = await fetchAccount();
      if (id === accountRequest.current) setAccount(next); // une réponse en retard ne remplace pas la plus récente
      return next;
    } catch (e) {
      console.warn("Account unavailable", e);
      return null;
    }
  }, []);

  // Retour de Stripe. Ces paramètres n'ouvrent aucun droit : la formule est toujours relue sur le serveur.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("paiement")) window.history.replaceState({}, "", window.location.pathname);
  }, []);

  useEffect(() => {
    if (paymentReturn !== "ok" || !user) return;
    let stopped = false;
    (async () => {
      for (let i = 0; i < 6 && !stopped; i++) {
        const next = await refreshAccount();
        if (next && next.plan !== "free") return setPaymentReturn("confirmed");
        await new Promise((resolve) => setTimeout(resolve, 2500));
      }
      if (!stopped) setPaymentReturn("pending");
    })();
    return () => {
      stopped = true;
    };
    // Une seule vérification par retour de paiement
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const choosePlan = async (plan: PlanId, trial = false) => {
    trackEvent("begin_checkout", { currency: "EUR", value: trial ? 0 : PLANS[plan].amount / 100, items: [{ item_id: plan, item_name: PLANS[plan].name }] });
    if (!auth.currentUser) {
      pendingPlan.current = { plan, trial };
      setPaywall(null);
      setShowTrial(false);
      setShowAuthModal(true);
      return;
    }
    try {
      await openCheckout(plan, language, trial);
    } catch (e) {
      if (e instanceof ApiError && ["ALREADY_ACTIVE", "TRIAL_USED"].includes(e.code)) refreshAccount();
      throw e;
    }
  };

  const handleSignedIn = () => {
    setShowAuthModal(false);
    const pending = pendingPlan.current;
    pendingPlan.current = null;
    if (!pending) return;
    openCheckout(pending.plan, language, pending.trial).catch((e) => {
      console.error("Checkout failed", e);
      setCheckoutError(e instanceof ApiError ? e.code : "other");
      navigate("pricing");
    });
  };

  useEffect(() => {
    const meta = METADATA_DICTIONARY[currentView === "editor" ? "swipe" : currentView];
    if (!meta) return; // la page 404 gère ses propres balises
    updateDOMMetaTags(meta);
    trackPageView(currentView === "editor" ? "/editor" : PATHS[currentView] || "/", meta.title);
  }, [currentView]);

  const saveApplication = (application: ApplicationResult) => {
    if (user) saveApplicationToFirestore(user.uid, application);
  };

  const handleUpdateApplication = (updated: ApplicationResult) => {
    if (currentApplication) replaceMatchApplication(currentApplication.id, updated);
    setSavedApplications((list) => list.map((a) => (a.id === currentApplication?.id ? updated : a)));
    setCurrentApplication(updated);
    saveApplication(updated);
  };

  const dark = currentView === "landing" || currentView === "swipe" || currentView === "pricing";

  return (
    <div className="min-h-screen bg-[#f7f9fb] flex flex-col justify-between text-slate-900 selection:bg-emerald-100 selection:text-emerald-900">
      <Navbar currentView={currentView} onNavigate={navigate} user={user} onOpenAuth={() => setShowAuthModal(true)} onTry={paymentsOpen && (!user || (account?.trialAvailable && account.plan === "free")) ? () => setShowTrial(true) : undefined} />

      <main className="flex-1 w-full">
        {(paymentReturn && paymentReturn !== "annule") || checkoutError ? (
          <div role="status" className="flex items-center justify-between gap-4 bg-emerald-500 px-4 py-3 text-sm font-semibold text-[#0a0a0a]">
            <span className="mx-auto">
              {checkoutError
                ? pricingTexts(language).errors[checkoutError as "other"] || pricingTexts(language).errors.other
                : paymentReturn === "confirmed"
                  ? account?.trial
                    ? "Ton essai gratuit a commencé. Tes swipes sont illimités."
                    : "Paiement confirmé. Tes swipes sont illimités et tes candidatures sont débloquées."
                  : paymentReturn === "pending"
                    ? "Ton paiement met plus de temps que prévu à être confirmé. Recharge la page dans une minute."
                    : user
                      ? "On vérifie ton paiement..."
                      : "Connecte-toi au compte utilisé pour payer afin d'activer ta formule."}
            </span>
            <button type="button" aria-label="Fermer" className="px-2 cursor-pointer" onClick={() => {
                setPaymentReturn(null);
                setCheckoutError("");
              }}>✕</button>
          </div>
        ) : null}
        {currentView === "landing" && <LandingView onStart={() => navigate("swipe")} onViewPricing={() => navigate("pricing")} />}

        {currentView === "swipe" && (
          <SwipeView
            signedIn={Boolean(user)}
            account={account}
            savedApplications={savedApplications}
            onPaywall={setPaywall}
            onNeedAccount={() => setShowAuthModal(true)}
            onAccountChange={refreshAccount}
            onApplicationReady={saveApplication}
            onOpenApplication={(application) => {
              setCurrentApplication(application);
              navigate("editor");
            }}
            onDeleteSaved={(id) => {
              setSavedApplications((list) => list.filter((a) => a.id !== id));
              if (user) deleteApplicationFromFirestore(id);
            }}
          />
        )}

        {currentView === "editor" && currentApplication && (
          <GeneratedDocsView
            application={currentApplication}
            onUpdateApplication={handleUpdateApplication}
            onOpenRegenerateModal={() => setShowRegenerateModal(true)}
            onOpenSendModal={() => setShowSendModal(true)}
            onBack={() => navigate("swipe")}
          />
        )}

        {currentView === "pricing" && (
          <PricingView account={account} signedIn={Boolean(user)} canceled={paymentReturn === "annule"} onStartFree={() => navigate("swipe")} onChoose={(plan) => choosePlan(plan)} />
        )}

        {currentView === "not-found" && <NotFoundView onNavigateHome={() => navigate("landing")} onNavigateSwipe={() => navigate("swipe")} />}
      </main>

      <Footer flush={dark} onOpenLegalModal={setLegalModalTab} />

      <AuthModal isOpen={showAuthModal} onClose={() => {
          pendingPlan.current = null;
          setShowAuthModal(false);
        }} onSuccess={handleSignedIn} />
      {showTrial && (
        <TrialModal
          onStart={() => choosePlan("month", true)}
          onSkip={() => {
            setShowTrial(false);
            navigate("swipe");
          }}
          onClose={() => setShowTrial(false)}
        />
      )}
      {paywall && <Paywall reason={paywall} account={account} onChoose={(plan) => choosePlan(plan)} onClose={() => setPaywall(null)} />}
      <LegalModal key={legalModalTab || "closed"} isOpen={legalModalTab !== null} initialTab={legalModalTab || "cgv"} onClose={() => setLegalModalTab(null)} />
      {showRegenerateModal && currentApplication && (
        <RegenerateModal application={currentApplication} onClose={() => setShowRegenerateModal(false)} onRegenerateComplete={(a) => {
          handleUpdateApplication(a);
          refreshAccount();
        }} onBlocked={(code) => {
          setShowRegenerateModal(false);
          if (code === "LIMIT_REACHED") setPaywall("applications");
          else setShowAuthModal(true);
        }} />
      )}
      {showSendModal && currentApplication && <SendApplicationModal application={currentApplication} onClose={() => setShowSendModal(false)} />}
    </div>
  );
}
