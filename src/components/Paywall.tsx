import React, { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { FREE_APPLICATIONS, FREE_SWIPES_PER_DAY, type Account, type PlanId } from "../../lib/plans";
import { PlanChoices } from "./PlanChoices";

export type PaywallReason = "swipes" | "applications";

interface PaywallProps {
  reason: PaywallReason;
  account: Account | null;
  onChoose: (plan: PlanId) => Promise<void>;
  onClose: () => void;
}

/** Affichée quand une limite est atteinte. On peut toujours la fermer. */
export const Paywall: React.FC<PaywallProps> = ({ reason, account, onChoose, onClose }) => {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  const pro = account?.plan === "pro";
  const [title, text] =
    reason === "swipes"
      ? ["Continue à swiper sans attendre demain", `Tes ${FREE_SWIPES_PER_DAY} swipes gratuits du jour sont utilisés. Choisis une formule pour continuer maintenant, ou reviens demain.`]
      : account?.trial
        ? ["Les candidatures de ton essai sont utilisées", `Tes ${account.applicationsLimit} candidatures d'essai sont prêtes. Le reste se débloque à la fin de l'essai, le ${account.until ? new Date(account.until).toLocaleDateString("fr", { day: "numeric", month: "long" }) : "jour du premier paiement"}. Tes offres restent dans tes matchs.`]
      : pro
        ? ["Tes candidatures du mois sont utilisées", `Tu as préparé ${account.applicationsLimit} candidatures ce mois-ci. Le compteur repart le 1er du mois prochain. Tes offres restent dans tes matchs.`]
        : account?.plan === "pass"
          ? ["Ton pass est entièrement utilisé", `Tes ${account.applicationsLimit} candidatures sont prêtes. Choisis une formule pour en préparer d'autres.`]
          : ["Prépare toutes tes candidatures", `Tes ${FREE_APPLICATIONS} candidatures offertes sont utilisées. L'offre reste dans tes matchs : choisis une formule pour obtenir le CV et la lettre.`];

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      aria-labelledby="paywall-title"
      className="landing-dark m-auto w-[calc(100%-2rem)] max-w-3xl rounded-2xl border border-white/15 p-0 text-white backdrop:bg-black/70"
    >
      <div className="relative p-6 sm:p-8">
        <button type="button" onClick={() => dialog.current?.close()} aria-label="Fermer" className="absolute right-3 top-3 p-2.5 text-white/60 hover:text-white cursor-pointer">
          <X className="h-5 w-5" />
        </button>
        <h2 id="paywall-title" className="pr-10 text-2xl font-bold tracking-tight text-balance">{title}</h2>
        <p className="mt-2 mb-6 max-w-xl text-white/75">{text}</p>
        {!pro && <PlanChoices compact onChoose={onChoose} />}
        <button type="button" onClick={() => dialog.current?.close()} className="mt-5 text-sm text-white/65 underline hover:text-white cursor-pointer">
          {pro ? "Fermer" : "Pas maintenant"}
        </button>
      </div>
    </dialog>
  );
};
