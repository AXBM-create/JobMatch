/** Formules et limites : seule source pour le site et pour Stripe. */
export const FREE_SWIPES_PER_DAY = 20;
export const FREE_APPLICATIONS = 3;

/** Essai gratuit de Pro mensuel : carte demandée, une seule fois par personne. */
export const TRIAL = { days: 3, applications: 10 } as const;

export type PlanId = "pass" | "month" | "quarter";

export interface Plan {
  id: PlanId;
  /** Nom affiché sur la page de paiement et les reçus */
  name: string;
  /** Centimes d'euro */
  amount: number;
  /** Absent : paiement unique, sans renouvellement */
  months?: number;
  days?: number;
  /** Candidatures (CV + lettre) par mois, ou pour toute la durée du pass */
  applications: number;
}

export const PLANS: Record<PlanId, Plan> = {
  pass: { id: "pass", name: "JobMatch Pass 7 jours", amount: 990, days: 7, applications: 25 },
  month: { id: "month", name: "JobMatch Pro mensuel", amount: 1990, months: 1, applications: 100 },
  quarter: { id: "quarter", name: "JobMatch Pro 3 mois", amount: 3990, months: 3, applications: 100 },
};

export const isPlanId = (value: unknown): value is PlanId => typeof value === "string" && Object.hasOwn(PLANS, value);

export interface Account {
  plan: "free" | "pass" | "pro";
  applicationsLeft: number;
  applicationsLimit: number;
  /** Fin du pass ou de la période payée (ISO) */
  until?: string;
  /** L'abonnement s'arrêtera à cette date */
  ending?: boolean;
  /** Essai gratuit en cours : premier paiement à la date `until`, sauf résiliation */
  trial?: boolean;
  /** L'utilisateur n'a encore jamais eu d'abonnement */
  trialAvailable?: boolean;
}
