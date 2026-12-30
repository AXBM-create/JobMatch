import React, { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { PLANS, type PlanId } from "../../lib/plans";
import { formatPrice, pricingTexts } from "../i18n/pricing";
import { useLanguage } from "../i18n/LanguageContext";
import { ApiError } from "../utils/api";

interface PlanChoicesProps {
  /** Lance le paiement (ou la connexion, si besoin) */
  onChoose: (plan: PlanId) => Promise<void>;
  compact?: boolean;
}

/** Les trois formules payantes : page Tarifs et fenêtre de paiement. */
export const PlanChoices: React.FC<PlanChoicesProps> = ({ onChoose, compact }) => {
  const { language } = useLanguage();
  const x = pricingTexts(language);
  const [busy, setBusy] = useState<PlanId | null>(null);
  const [error, setError] = useState("");

  const choose = async (id: PlanId) => {
    setBusy(id);
    setError("");
    try {
      await onChoose(id);
    } catch (e) {
      const code = e instanceof ApiError ? e.code : "";
      setError(x.errors[code as keyof typeof x.errors] || x.errors.other);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div>
      <div className={`grid gap-3 ${compact ? "sm:grid-cols-3" : "md:grid-cols-3 md:gap-5"}`}>
        {(["quarter", "month", "pass"] as const).map((id) => {
          const plan = PLANS[id];
          const main = id === "quarter";
          return (
            <div key={id} className={`flex flex-col rounded-xl ${compact ? "p-4" : "p-6"} ${main ? "bg-white text-[#141414]" : "bg-white/[0.07] text-white"}`}>
              <h3 className="font-semibold">{x[id]}</h3>
              <p className={`mt-2 font-bold tracking-tight ${compact ? "text-2xl" : "text-4xl"}`}>{formatPrice(plan.amount, language)}</p>
              <p className={`mt-1 text-sm ${main ? "text-[#141414]/70" : "text-white/65"}`}>{x[`${id}Note`]}</p>
              {main && <p className="mt-2 text-sm font-semibold text-emerald-700">{x.best}, {x.perMonth.replace("{price}", formatPrice(plan.amount / plan.months!, language))}</p>}
              <ul className={`mt-4 mb-5 space-y-2 text-sm ${main ? "" : "text-white/85"}`}>
                {[x.unlimited, id === "pass" ? x.passApps : x.proApps].map((f) => (
                  <li key={f} className="flex gap-2">
                    <Check className={`mt-0.5 h-4 w-4 shrink-0 ${main ? "text-emerald-700" : "text-emerald-400"}`} /> {f}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                data-plan={id}
                disabled={busy !== null}
                onClick={() => choose(id)}
                aria-label={`${x.choose} ${x[id]}`}
                className={`mt-auto inline-flex min-h-11 w-full items-center justify-center rounded-sm px-4 py-3 text-sm font-bold transition-colors cursor-pointer disabled:opacity-50 ${main ? "bg-emerald-500 text-[#0a0a0a] hover:bg-emerald-400" : "border border-white/35 hover:bg-white/10"}`}
              >
                {busy === id ? <Loader2 className="h-4 w-4 animate-spin" /> : x.choose}
              </button>
            </div>
          );
        })}
      </div>
      {error && <p role="alert" className="mt-4 text-sm text-rose-300">{error}</p>}
    </div>
  );
};
