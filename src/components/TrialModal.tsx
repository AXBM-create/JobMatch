import React, { useEffect, useRef, useState } from "react";
import { Check, Loader2, X } from "lucide-react";
import { fill, pricingTexts } from "../i18n/pricing";
import { useLanguage } from "../i18n/LanguageContext";
import { ApiError } from "../utils/api";

interface TrialModalProps {
  onStart: () => Promise<void>;
  /** Continuer avec la formule gratuite, sans carte */
  onSkip: () => void;
  onClose: () => void;
}

/** Ouverte par « Essayer gratuitement » : le prix après l'essai est annoncé avant la carte. */
export const TrialModal: React.FC<TrialModalProps> = ({ onStart, onSkip, onClose }) => {
  const { language } = useLanguage();
  const x = pricingTexts(language);
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  const start = async () => {
    setBusy(true);
    setError("");
    try {
      await onStart();
    } catch (e) {
      const code = e instanceof ApiError ? e.code : "";
      setError(x.errors[code as keyof typeof x.errors] || x.errors.other);
    } finally {
      setBusy(false);
    }
  };

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      aria-labelledby="trial-title"
      className="landing-dark m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-white/15 p-0 text-white backdrop:bg-black/70"
    >
      <div className="relative p-6 sm:p-8">
        <button type="button" onClick={() => dialog.current?.close()} aria-label="✕" className="absolute right-3 top-3 p-2.5 text-white/60 hover:text-white cursor-pointer">
          <X className="h-5 w-5" />
        </button>
        <h2 id="trial-title" className="pr-10 text-2xl font-bold tracking-tight text-balance">{fill(x.trial.title, language)}</h2>
        <p id="trial-price" className="mt-3 text-white/85">{fill(x.trial.text, language)}</p>
        <ul className="mt-5 space-y-2 text-sm text-white/85">
          {x.trial.features.map((f) => (
            <li key={f} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> {fill(f, language)}</li>
          ))}
        </ul>
        <button type="button" id="trial-start" onClick={start} disabled={busy} className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-sm bg-emerald-500 px-4 py-3 font-bold text-[#0a0a0a] hover:bg-emerald-400 disabled:opacity-50 cursor-pointer">
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : x.trial.cta}
        </button>
        {error && <p role="alert" className="mt-3 text-sm text-rose-300">{error}</p>}
        <button type="button" id="trial-skip" onClick={onSkip} className="mt-3 min-h-11 w-full text-sm text-white/70 underline hover:text-white cursor-pointer">{x.trial.skip}</button>
      </div>
    </dialog>
  );
};
