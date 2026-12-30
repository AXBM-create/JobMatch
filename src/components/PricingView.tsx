/**
 * @file PricingView.tsx
 * @description Tarifs : gratuit, puis trois formules payées sur Stripe.
 */
import React, { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import type { Account, PlanId } from "../../lib/plans";
import { fill, pricingTexts } from "../i18n/pricing";
import { useLanguage } from "../i18n/LanguageContext";
import { ApiError, openBillingPortal } from "../utils/api";
import { PlanChoices } from "./PlanChoices";

interface PricingViewProps {
  account: Account | null;
  signedIn: boolean;
  canceled: boolean;
  onStartFree: () => void;
  onChoose: (plan: PlanId) => Promise<void>;
}

export const PricingView: React.FC<PricingViewProps> = ({ account, signedIn, canceled, onStartFree, onChoose }) => {
  const { language } = useLanguage();
  const x = pricingTexts(language);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState("");
  const paid = account && account.plan !== "free";
  const until = account?.until && new Date(account.until).toLocaleDateString(language, { day: "numeric", month: "long", year: "numeric" });

  const manage = async () => {
    setOpening(true);
    setError("");
    try {
      await openBillingPortal();
    } catch (e) {
      const code = e instanceof ApiError ? e.code : "";
      setError(x.errors[code as keyof typeof x.errors] || x.errors.other);
      setOpening(false);
    }
  };

  const manageButton = (
    <button type="button" id="manage-billing" onClick={manage} disabled={opening} className="inline-flex min-h-11 items-center gap-2 font-semibold text-emerald-400 underline hover:text-emerald-300 cursor-pointer">
      {opening && <Loader2 className="h-4 w-4 animate-spin" />} {x.manage}
    </button>
  );

  return (
    <div className="landing-dark min-h-[calc(100svh-4rem)]">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
        {canceled && <p role="status" className="mb-8 rounded-md bg-white/10 px-4 py-3 text-sm">{x.canceled}</p>}
        <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-balance sm:text-5xl">{x.title}</h1>
        <p className="mt-4 max-w-xl text-lg text-white/70">{x.subtitle}</p>

        {paid && (
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/[0.07] px-5 py-4">
            <p>
              {x.current} : <strong>{account.plan === "pass" ? x.pass : "Pro"}</strong>
              <span className="text-white/65">, {fill(account.trial ? (account.ending ? x.trial.statusEnding : x.trial.status) : x.status, language, { date: until || "", left: account.applicationsLeft, limit: account.applicationsLimit })}</span>
            </p>
            {manageButton}
          </div>
        )}

        {account?.plan !== "pro" && (
          <div className="mt-10">
            <PlanChoices onChoose={onChoose} />
          </div>
        )}

        {!paid && (
        <div className="mt-5 flex flex-col gap-5 rounded-xl border border-white/15 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold">{x.free} : {x.freePrice.toLocaleLowerCase(language)}, {x.freeNote}</h2>
            <ul className="mt-3 flex flex-col gap-x-6 gap-y-1.5 text-sm text-white/80 sm:flex-row sm:flex-wrap">
              {x.freeFeatures.map((f) => (
                <li key={f} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> {f}</li>
              ))}
            </ul>
          </div>
          <button type="button" onClick={onStartFree} className="min-h-11 shrink-0 rounded-sm border border-white/35 px-5 py-3 text-sm font-bold hover:bg-white/10 cursor-pointer">{x.freeCta}</button>
        </div>
        )}
        <p className="mt-4 max-w-2xl text-sm text-white/65">{x.countsAs}</p>
        {error && <p role="alert" className="mt-4 text-sm text-rose-300">{error}</p>}

        <h2 className="mt-16 text-2xl font-bold tracking-tight">{x.faq}</h2>
        <dl className="mt-6 grid gap-x-10 gap-y-7 sm:grid-cols-2">
          {x.q.map(([q, a]) => (
            <div key={q}>
              <dt className="font-semibold">{q}</dt>
              <dd className="mt-1.5 text-white/70">{a}</dd>
            </div>
          ))}
        </dl>
        {signedIn && !paid && <div className="mt-10">{manageButton}</div>}
      </div>
    </div>
  );
};
