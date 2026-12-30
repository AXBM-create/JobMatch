import React, { useEffect, useState } from "react";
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
import { ApplicationResult, SubscriptionPlan, UserProfile, ViewState } from "./types";
import { auth, onAuthStateChanged, User } from "./firebase";
import {
  deleteApplicationFromFirestore,
  getUserProfile,
  loadUserApplicationsFromFirestore,
  saveApplicationToFirestore,
  upgradeUserPlan,
} from "./services/firestoreService";
import { isValidApplication } from "./utils/application";
import { METADATA_DICTIONARY, updateDOMMetaTags } from "./seo/metadata";
import { trackPageView } from "./utils/analytics";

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
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showRegenerateModal, setShowRegenerateModal] = useState(false);
  const [showSendModal, setShowSendModal] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState<"cgv" | "privacy" | "mentions" | null>(null);

  const isPaidUser = userProfile?.plan === "pro" || userProfile?.plan === "executive";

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
        setUserProfile(null);
        setSavedApplications([]);
        return;
      }
      setUserProfile(await getUserProfile(currentUser.uid, currentUser.email || undefined, currentUser.displayName || undefined));
      setSavedApplications((await loadUserApplicationsFromFirestore(currentUser.uid)).filter(isValidApplication));
    });
  }, []);

  // Listen for Stripe redirect parameters (e.g. ?payment_success=true&plan={CHECKOUT_SESSION_ID})
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("payment_success") === "true") {
      const planParam = urlParams.get("plan");
      const sessionId = urlParams.get("session_id") || (planParam && planParam.startsWith("cs_") ? planParam : null);

      const applyUpgrade = (targetPlan: SubscriptionPlan) => {
        if (user) {
          upgradeUserPlan(user.uid, targetPlan).then(() => {
            getUserProfile(user.uid).then((p) => {
              if (p) setUserProfile(p);
            });
          });
        } else {
          setUserProfile((prev) => prev ? { ...prev, plan: targetPlan, subscriptionStatus: "active", creditsRemaining: 999 } : null);
        }
      };

      if (sessionId) {
        // Query Stripe session details to get exact planId ("pro" | "executive")
        fetch(`/api/checkout-session-details?session_id=${sessionId}`)
          .then((res) => res.json())
          .then((data) => {
            const detectedPlan: SubscriptionPlan = data?.planId === "executive" ? "executive" : "pro";
            applyUpgrade(detectedPlan);
          })
          .catch(() => {
            applyUpgrade("pro");
          });
      } else {
        const directPlan: SubscriptionPlan = planParam === "executive" ? "executive" : "pro";
        applyUpgrade(directPlan);
      }

      // Clean query string from URL bar without reloading
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [user]);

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

  const dark = currentView === "landing" || currentView === "swipe";

  return (
    <div className="min-h-screen bg-[#f7f9fb] flex flex-col justify-between text-slate-900 selection:bg-emerald-100 selection:text-emerald-900">
      <Navbar currentView={currentView} onNavigate={navigate} user={user} onOpenAuth={() => setShowAuthModal(true)} />

      <main className="flex-1 w-full">
        {currentView === "landing" && <LandingView onStart={() => navigate("swipe")} onViewPricing={() => navigate("pricing")} />}

        {currentView === "swipe" && (
          <SwipeView
            isPaidUser={isPaidUser}
            savedApplications={savedApplications}
            onOpenPricing={() => navigate("pricing")}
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

        {currentView === "pricing" && <PricingView onStartFree={() => navigate("swipe")} user={user} userProfile={userProfile} />}

        {currentView === "not-found" && <NotFoundView onNavigateHome={() => navigate("landing")} onNavigateSwipe={() => navigate("swipe")} />}
      </main>

      <Footer flush={dark} onOpenLegalModal={setLegalModalTab} />

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} onSuccess={() => setShowAuthModal(false)} />
      <LegalModal isOpen={legalModalTab !== null} initialTab={legalModalTab || "cgv"} onClose={() => setLegalModalTab(null)} />
      {showRegenerateModal && currentApplication && (
        <RegenerateModal application={currentApplication} onClose={() => setShowRegenerateModal(false)} onRegenerateComplete={handleUpdateApplication} />
      )}
      {showSendModal && currentApplication && <SendApplicationModal application={currentApplication} onClose={() => setShowSendModal(false)} />}
    </div>
  );
}
